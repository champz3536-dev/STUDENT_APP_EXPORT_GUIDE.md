import 'dotenv/config';
import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import { compileArduinoSketch } from './src/lib/arduinoCompiler.ts';
import {
  ADMIN_EMAIL,
  LEVEL_COMPLETION_REQUIREMENTS,
  TESTING_SITE,
  computeTierPoints,
  emailToKey,
  formatSchoolForCertificate,
  isAdminEmail,
  type CertTierKey,
} from './src/lib/testingConfig.ts';
import {
  TESTING_DATABASE_ID,
  buildSetWriteWithServerTime,
  evaluateUserAccess,
  extractBearerToken,
  fsCommitWrites,
  fsDeleteDoc,
  fsGetDoc,
  fsListCollection,
  verifyFirebaseIdToken,
  type AccessEvaluation,
  type VerifiedFirebaseUser,
} from './server/firebaseServer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const MAX_CODE_CHARS = 32_000;
const ALLOWED_BOARDS = new Set(['arduino-uno']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CERT_ID_REGEX = /^EL360-(L[1-4]|ALL)-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

interface AuthedRequest extends Request {
  authUser?: VerifiedFirebaseUser;
  access?: AccessEvaluation;
}

function isValidCompilerUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateCertId(tier: CertTierKey): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(8);
  let partA = '';
  let partB = '';
  for (let i = 0; i < 4; i++) {
    partA += alphabet[bytes[i] % alphabet.length];
    partB += alphabet[bytes[i + 4] % alphabet.length];
  }
  return `EL360-${tier}-${partA}-${partB}`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  function getEmailProvider(): 'gmail-smtp' | 'resend' | 'none' {
    const gmailUser = (process.env.GMAIL_USER ?? '').trim();
    const gmailPass = (process.env.GMAIL_APP_PASSWORD ?? '').replace(/\s+/g, '');
    if (gmailUser && gmailPass) return 'gmail-smtp';
    const resendKey = (process.env.RESEND_API_KEY ?? '').trim();
    if (resendKey) return 'resend';
    return 'none';
  }

  async function sendEmail(args: {
    to: string;
    subject: string;
    html: string;
    text: string;
  }): Promise<{ sent: boolean; provider: 'gmail-smtp' | 'resend' | 'none'; reason: string; detail?: string }> {
    const gmailUser = (process.env.GMAIL_USER ?? '').trim();
    const gmailPass = (process.env.GMAIL_APP_PASSWORD ?? '').replace(/\s+/g, '');
    const fromName = (process.env.EMAIL_FROM_NAME ?? '').trim().replace(/[\r\n"<>]/g, '') || 'ElectroLab 360';

    if (gmailUser && gmailPass) {
      try {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: gmailUser,
            pass: gmailPass,
          },
        });
        await transporter.sendMail({
          from: `"${fromName}" <${gmailUser}>`,
          replyTo: gmailUser,
          to: args.to,
          subject: args.subject,
          text: args.text,
          html: args.html,
        });
        return { sent: true, provider: 'gmail-smtp', reason: 'sent' };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'SMTP send failed';
        return {
          sent: false,
          provider: 'gmail-smtp',
          reason: 'provider-error',
          detail: message.slice(0, 180),
        };
      }
    }

    const resendKey = (process.env.RESEND_API_KEY ?? '').trim();
    const resendFrom =
      (process.env.WELCOME_FROM_EMAIL ?? '').trim() || `${fromName} <onboarding@resend.dev>`;
    if (resendKey) {
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [args.to],
            subject: args.subject,
            html: args.html,
            text: args.text,
          }),
        });
        if (!emailRes.ok) {
          const errText = await emailRes.text().catch(() => '');
          return {
            sent: false,
            provider: 'resend',
            reason: 'provider-error',
            detail: errText.slice(0, 180),
          };
        }
        return { sent: true, provider: 'resend', reason: 'sent' };
      } catch {
        return { sent: false, provider: 'resend', reason: 'network-error' };
      }
    }

    return { sent: false, provider: 'none', reason: 'email-not-configured' };
  }

  async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const verified = await verifyFirebaseIdToken(token);
    if (!verified) {
      res.status(401).json({ error: 'Invalid or expired sign-in token.' });
      return;
    }
    if (!verified.emailVerified) {
      res.status(403).json({ error: 'A verified email address is required.' });
      return;
    }
    req.authUser = verified;
    next();
  }

  async function requireTestingAccess(req: AuthedRequest, res: Response, next: NextFunction) {
    await requireAuth(req, res, async () => {
      if (!req.authUser) return;
      try {
        const access = await evaluateUserAccess(req.authUser);
        req.access = access;
        if (!access.allowed) {
          res.status(403).json({
            error: access.isBlocked
              ? TESTING_SITE
                ? 'Your account is blocked on this testing site.'
                : 'Your account has been blocked by the administrator.'
              : TESTING_SITE
                ? 'Access restricted to the admin and approved testers.'
                : 'Access restricted by the administrator.',
            code: access.isBlocked ? 'blocked' : 'not-tester',
          });
          return;
        }
        next();
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Access check failed.';
        res.status(502).json({ error: msg });
      }
    });
  }

  async function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
    await requireAuth(req, res, () => {
      if (!req.authUser || !isAdminEmail(req.authUser.email)) {
        res.status(403).json({ error: `Admin access is restricted to ${ADMIN_EMAIL}.` });
        return;
      }
      next();
    });
  }

  app.get('/api/health', (_req, res) => {
    const remoteUrl = (process.env.ARDUINO_COMPILER_URL ?? '').trim();
    const hasRemote = remoteUrl.length > 0 && isValidCompilerUrl(remoteUrl);
    res.json({
      ok: true,
      testingSite: TESTING_SITE,
      databaseId: TESTING_DATABASE_ID,
      compiler: hasRemote ? 'remote-arduino-cli' : 'builtin-sim',
      emailProvider: getEmailProvider(),
    });
  });

  app.get('/api/access/status', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const access = await evaluateUserAccess(req.authUser!);
      res.json(access);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Could not verify access status.',
      });
    }
  });

  // --- Admin Endpoints (electrolab360@gmail.com only, testing DB only, never touches Auth) ---

  app.get('/api/admin/overview', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const idToken = req.authUser!.idToken;
    try {
      const collectionNames = [
        'users',
        'testers',
        'blockedUsers',
        'learnerProfiles',
        'learnerProgress',
        'projects',
        'publicCertificates',
      ] as const;

      const settled = await Promise.allSettled([
        fsListCollection('users', idToken, 200),
        fsListCollection('testers', idToken, 200),
        fsListCollection('blockedUsers', idToken, 200),
        fsListCollection('learnerProfiles', idToken, 200),
        fsListCollection('learnerProgress', idToken, 200),
        fsListCollection('projects', idToken, 300),
        fsListCollection('publicCertificates', idToken, 200),
      ]);

      const warnings: string[] = [];
      const docsByIndex = settled.map((result, idx) => {
        if (result.status === 'fulfilled') return result.value;
        const msg =
          result.reason instanceof Error
            ? result.reason.message
            : `Could not read ${collectionNames[idx]}`;
        warnings.push(msg);
        return [];
      });

      const [
        usersDocs,
        testersDocs,
        blockedDocs,
        learnerProfilesDocs,
        learnerProgressDocs,
        projectsDocs,
        certsDocs,
      ] = docsByIndex;

      const blockedByUid = new Map(blockedDocs.map((d) => [d.id, d.fields]));
      const profileByUid = new Map(learnerProfilesDocs.map((d) => [d.id, d.fields]));
      const progressByUid = new Map(learnerProgressDocs.map((d) => [d.id, d.fields]));
      const testerEmails = new Set(
        testersDocs.map((d) => String(d.fields.email ?? '').toLowerCase())
      );

      const userIds = new Set<string>([
        ...usersDocs.map((d) => d.id),
        ...learnerProfilesDocs.map((d) => d.id),
        ...learnerProgressDocs.map((d) => d.id),
        ...blockedDocs.map((d) => d.id),
      ]);

      const users = Array.from(userIds).map((uid) => {
        const userDoc = usersDocs.find((d) => d.id === uid)?.fields;
        const lp = profileByUid.get(uid);
        const prog = progressByUid.get(uid);
        const blk = blockedByUid.get(uid);
        const email = String(userDoc?.email ?? lp?.email ?? blk?.email ?? '').toLowerCase();
        const userProjects = projectsDocs.filter((p) => String(p.fields.ownerId ?? '') === uid);
        const completedExps = Array.isArray(prog?.completedExperiments) ? prog.completedExperiments.length : 0;
        const completedProjs = Array.isArray(prog?.completedProjects) ? prog.completedProjects.length : 0;

        return {
          uid,
          email,
          displayName: String(userDoc?.displayName ?? lp?.fullName ?? (email.split('@')[0] || 'User')),
          age: lp?.age ?? null,
          school: lp?.school ?? null,
          isMinor: Boolean(lp?.isMinor),
          guardianConsent: Boolean(lp?.guardianConsent),
          guardianName: lp?.guardianName ? String(lp.guardianName) : null,
          guardianEmail: lp?.guardianEmail ? String(lp.guardianEmail) : null,
          guardianRelationship: lp?.guardianRelationship ? String(lp.guardianRelationship) : null,
          consentVerifiedAt: lp?.consentVerifiedAt ?? null,
          isAdmin: isAdminEmail(email),
          isTester: isAdminEmail(email) || testerEmails.has(email),
          isBlocked: Boolean(blk),
          blockReason: blk?.reason ? String(blk.reason) : null,
          projectCount: userProjects.length,
          completedExperiments: completedExps,
          completedProjects: completedProjs,
          totalPoints: Number(prog?.totalPoints ?? 0),
          createdAt: userDoc?.createdAt ?? lp?.createdAt ?? null,
          updatedAt: userDoc?.updatedAt ?? lp?.updatedAt ?? prog?.updatedAt ?? null,
        };
      });

      const testers = testersDocs.map((d) => ({
        key: d.id,
        email: String(d.fields.email ?? '').toLowerCase(),
        note: String(d.fields.note ?? ''),
        addedBy: String(d.fields.addedBy ?? ADMIN_EMAIL),
        createdAt: d.fields.createdAt ?? null,
      }));

      const projects = projectsDocs.map((d) => ({
        id: d.id,
        ownerId: String(d.fields.ownerId ?? ''),
        name: String(d.fields.name ?? 'Untitled'),
        description: String(d.fields.description ?? ''),
        board: String(d.fields.board ?? 'arduino-uno'),
        code: String(d.fields.code ?? ''),
        circuitParts: Array.isArray(d.fields.circuitParts) ? d.fields.circuitParts : [],
        circuitWires: Array.isArray(d.fields.circuitWires) ? d.fields.circuitWires : [],
        updatedAt: d.fields.updatedAt ?? null,
      }));

      const certificates = certsDocs.map((d) => ({
        certificateId: String(d.fields.certificateId ?? d.id),
        ownerId: String(d.fields.ownerId ?? ''),
        recipientName: String(d.fields.recipientName ?? ''),
        title: String(d.fields.title ?? ''),
        tier: String(d.fields.tier ?? ''),
        levelLabel: String(d.fields.levelLabel ?? ''),
        schoolDisplay: String(d.fields.schoolDisplay ?? ''),
        totalPoints: Number(d.fields.totalPoints ?? 0),
        issuedBy: String(d.fields.issuedBy ?? 'ElectroLab 360'),
        issuedAt: d.fields.issuedAt ?? null,
        status: String(d.fields.status ?? 'valid'),
      }));

      let diagnostics: Record<string, string | boolean> | undefined;
      if (warnings.length > 0 && req.authUser) {
        let restOwnUserGet = 'untested';
        try {
          const ownDoc = await fsGetDoc(`users/${req.authUser.uid}`, idToken);
          restOwnUserGet = ownDoc ? 'ok (exists)' : 'ok (missing)';
        } catch (err) {
          restOwnUserGet = err instanceof Error ? err.message.slice(0, 140) : 'failed';
        }
        diagnostics = {
          tokenEmailExact: req.authUser.rawEmail,
          tokenEmailVerified: `${String(req.authUser.emailVerified)} (${req.authUser.emailVerifiedType})`,
          tokenProvider: req.authUser.signInProvider,
          restOwnUserGet,
          matchesExactAdminLiteral: req.authUser.rawEmail === ADMIN_EMAIL,
        };
      }

      res.json({
        databaseId: TESTING_DATABASE_ID,
        users,
        testers,
        projects,
        certificates,
        warnings,
        ...(diagnostics ? { diagnostics } : {}),
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to load admin overview.',
      });
    }
  });

  app.post('/api/admin/testers', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const body = req.body as Record<string, unknown> | null;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 200) : '';

    if (!email || email.length > 200 || !EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Enter a valid email address.' });
      return;
    }
    const key = emailToKey(email);
    if (!SAFE_ID_REGEX.test(key)) {
      res.status(400).json({ error: 'Email cannot be converted to a valid tester ID.' });
      return;
    }

    try {
      const write = buildSetWriteWithServerTime(
        `testers/${key}`,
        {
          email,
          note,
          addedBy: ADMIN_EMAIL,
        },
        ['createdAt']
      );
      await fsCommitWrites([write], req.authUser!.idToken);
      res.json({ ok: true, key, email, note });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Could not add tester.' });
    }
  });

  app.delete('/api/admin/testers/:emailKey', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const emailKey = String(req.params.emailKey ?? '').trim();
    if (!SAFE_ID_REGEX.test(emailKey)) {
      res.status(400).json({ error: 'Invalid tester key.' });
      return;
    }
    if (emailKey === emailToKey(ADMIN_EMAIL)) {
      res.status(400).json({ error: 'The admin email cannot be removed.' });
      return;
    }
    try {
      await fsDeleteDoc(`testers/${emailKey}`, req.authUser!.idToken);
      res.json({ ok: true, key: emailKey });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Could not remove tester.' });
    }
  });

  app.post('/api/admin/users/:uid/block', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const uid = String(req.params.uid ?? '').trim();
    const body = req.body as Record<string, unknown> | null;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase().slice(0, 200) : '';
    const reason =
      typeof body?.reason === 'string' && body.reason.trim()
        ? body.reason.trim().slice(0, 300)
        : TESTING_SITE
          ? 'Blocked by admin on testing site.'
          : 'Blocked by administrator.';

    if (!SAFE_ID_REGEX.test(uid)) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }
    if (uid === req.authUser!.uid || isAdminEmail(email)) {
      res.status(400).json({ error: 'The admin account cannot be blocked.' });
      return;
    }

    try {
      const write = buildSetWriteWithServerTime(
        `blockedUsers/${uid}`,
        {
          uid,
          email,
          reason,
          blockedBy: ADMIN_EMAIL,
        },
        ['blockedAt']
      );
      await fsCommitWrites([write], req.authUser!.idToken);
      res.json({ ok: true, uid, testingDatabaseOnly: TESTING_SITE });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Could not block user.' });
    }
  });

  app.delete('/api/admin/users/:uid/block', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const uid = String(req.params.uid ?? '').trim();
    if (!SAFE_ID_REGEX.test(uid)) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }
    try {
      await fsDeleteDoc(`blockedUsers/${uid}`, req.authUser!.idToken);
      res.json({ ok: true, uid });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Could not unblock user.' });
    }
  });

  app.delete('/api/admin/users/:uid', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const uid = String(req.params.uid ?? '').trim();
    if (!SAFE_ID_REGEX.test(uid)) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }
    if (uid === req.authUser!.uid) {
      res.status(400).json({ error: 'You cannot remove the admin account.' });
      return;
    }

    const idToken = req.authUser!.idToken;
    try {
      const [userDoc, lpDoc, blockedDoc, projectsDocs, certsDocs] = await Promise.all([
        fsGetDoc(`users/${uid}`, idToken).catch(() => null),
        fsGetDoc(`learnerProfiles/${uid}`, idToken).catch(() => null),
        fsGetDoc(`blockedUsers/${uid}`, idToken).catch(() => null),
        fsListCollection('projects', idToken, 300),
        fsListCollection('publicCertificates', idToken, 200),
      ]);

      const targetEmail = String(
        userDoc?.fields.email ?? lpDoc?.fields.email ?? blockedDoc?.fields.email ?? ''
      ).toLowerCase();
      if (isAdminEmail(targetEmail)) {
        res.status(400).json({ error: 'The admin account cannot be removed.' });
        return;
      }

      const deletions: Promise<void>[] = [
        fsDeleteDoc(`users/${uid}`, idToken),
        fsDeleteDoc(`learnerProfiles/${uid}`, idToken),
        fsDeleteDoc(`learnerProgress/${uid}`, idToken),
        fsDeleteDoc(`consentRecords/${uid}`, idToken),
      ];

      for (const proj of projectsDocs) {
        if (String(proj.fields.ownerId ?? '') === uid) {
          deletions.push(fsDeleteDoc(`projects/${proj.id}`, idToken));
        }
      }
      for (const cert of certsDocs) {
        if (String(cert.fields.ownerId ?? '') === uid) {
          deletions.push(fsDeleteDoc(`publicCertificates/${cert.id}`, idToken));
        }
      }
      if (targetEmail && !isAdminEmail(targetEmail)) {
        const key = emailToKey(targetEmail);
        if (SAFE_ID_REGEX.test(key)) {
          deletions.push(fsDeleteDoc(`testers/${key}`, idToken));
        }
      }

      const existingReason =
        blockedDoc && typeof blockedDoc.fields.reason === 'string' && blockedDoc.fields.reason.trim()
          ? blockedDoc.fields.reason.trim().slice(0, 300)
          : 'Removed and blocked by admin.';

      const blockWrite = buildSetWriteWithServerTime(
        `blockedUsers/${uid}`,
        {
          uid,
          email: targetEmail.slice(0, 200),
          reason: existingReason,
          blockedBy: ADMIN_EMAIL,
        },
        ['blockedAt']
      );

      await Promise.all([...deletions, fsCommitWrites([blockWrite], idToken)]);
      res.json({
        ok: true,
        uid,
        blocked: true,
        testingDatabaseOnly: TESTING_SITE,
        firebaseAuthUntouched: true,
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Could not remove user data from database.',
      });
    }
  });

  app.post('/api/admin/certificates/:certId/status', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const certId = String(req.params.certId ?? '').trim().toUpperCase();
    const body = req.body as Record<string, unknown> | null;
    const status = body?.status === 'revoked' ? 'revoked' : body?.status === 'valid' ? 'valid' : null;
    if (!CERT_ID_REGEX.test(certId) || !status) {
      res.status(400).json({ error: 'Invalid certificate ID or status.' });
      return;
    }
    try {
      const existing = await fsGetDoc(`publicCertificates/${certId}`, req.authUser!.idToken);
      if (!existing) {
        res.status(404).json({ error: 'Certificate not found.' });
        return;
      }
      const write = buildSetWriteWithServerTime(
        `publicCertificates/${certId}`,
        { status },
        [],
        ['status']
      );
      await fsCommitWrites([write], req.authUser!.idToken);
      res.json({ ok: true, certificateId: certId, status });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Could not update certificate.' });
    }
  });

  // --- Public Certificate Verification (exact ID only, no listing, no PII) ---

  app.get('/api/certificates/verify/:certId', async (req: Request, res: Response) => {
    const certId = String(req.params.certId ?? '').trim().toUpperCase();
    if (!CERT_ID_REGEX.test(certId)) {
      res.status(400).json({
        valid: false,
        error: 'Certificate ID format must look like EL360-L1-ABCD-2345 or EL360-ALL-ABCD-2345.',
      });
      return;
    }

    try {
      const doc = await fsGetDoc(`publicCertificates/${certId}`);
      if (!doc) {
        res.status(404).json({
          valid: false,
          error: `No issued certificate matches this ID on the ElectroLab 360 ${TESTING_SITE ? 'testing' : 'student'} database.`,
        });
        return;
      }
      const status = String(doc.fields.status ?? 'valid');
      res.json({
        valid: status === 'valid',
        certificate: {
          certificateId: String(doc.fields.certificateId ?? certId),
          recipientName: String(doc.fields.recipientName ?? ''),
          title: String(doc.fields.title ?? ''),
          tier: String(doc.fields.tier ?? ''),
          levelLabel: String(doc.fields.levelLabel ?? ''),
          schoolDisplay: String(doc.fields.schoolDisplay ?? ''),
          totalPoints: Number(doc.fields.totalPoints ?? 0),
          issuedBy: String(doc.fields.issuedBy ?? 'ElectroLab 360'),
          issuedAt: doc.fields.issuedAt ?? null,
          status,
          testingSite: Boolean(doc.fields.testingSite),
        },
      });
    } catch {
      res.status(502).json({
        valid: false,
        error: `Verification service could not reach the ${TESTING_SITE ? 'testing' : 'student'} database.`,
      });
    }
  });

  // --- Certificate Issuance (Strictly only after completing the level or course) ---

  app.post('/api/certificates/issue', requireTestingAccess, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const body = req.body as Record<string, unknown> | null;
    const rawTier = typeof body?.tier === 'string' ? body.tier.trim().toUpperCase() : '';
    if (!(rawTier in LEVEL_COMPLETION_REQUIREMENTS)) {
      res.status(400).json({ error: 'Invalid certificate tier.' });
      return;
    }
    const tier = rawTier as CertTierKey;
    const reqs = LEVEL_COMPLETION_REQUIREMENTS[tier];

    try {
      const [profileDoc, progressDoc] = await Promise.all([
        fsGetDoc(`learnerProfiles/${user.uid}`, user.idToken),
        fsGetDoc(`learnerProgress/${user.uid}`, user.idToken),
      ]);

      if (!profileDoc) {
        res.status(400).json({ error: 'Complete your learner profile before issuing a certificate.' });
        return;
      }
      if (!progressDoc) {
        res.status(403).json({ error: 'No completed learning progress found.' });
        return;
      }

      const completedExps = Array.isArray(progressDoc.fields.completedExperiments)
        ? progressDoc.fields.completedExperiments.map(String)
        : [];
      const completedTasks = Array.isArray(progressDoc.fields.completedTasks)
        ? progressDoc.fields.completedTasks.map(String)
        : [];
      const completedProjs = Array.isArray(progressDoc.fields.completedProjects)
        ? progressDoc.fields.completedProjects.map(String)
        : [];

      const expSet = new Set(completedExps);
      const projSet = new Set(completedProjs);
      const missingExp = reqs.experiments.filter((id) => !expSet.has(id));
      const missingProj = reqs.projects.filter((id) => !projSet.has(id));

      if (missingExp.length > 0 || missingProj.length > 0) {
        res.status(403).json({
          error: `Certificate is locked. Finish ${missingExp.length} more experiment(s) and ${missingProj.length} more capstone project(s) for ${tier}.`,
        });
        return;
      }

      const existingIds =
        progressDoc.fields.certificateIds && typeof progressDoc.fields.certificateIds === 'object'
          ? (progressDoc.fields.certificateIds as Record<string, string>)
          : {};
      const existingDates =
        progressDoc.fields.certificateIssuedDates &&
        typeof progressDoc.fields.certificateIssuedDates === 'object'
          ? (progressDoc.fields.certificateIssuedDates as Record<string, string>)
          : {};

      const existingCertId = existingIds[tier];
      if (existingCertId && CERT_ID_REGEX.test(existingCertId)) {
        const existingCertDoc = await fsGetDoc(`publicCertificates/${existingCertId}`, user.idToken).catch(() => null);
        if (existingCertDoc) {
          res.json({
            alreadyIssued: true,
            certificate: {
              certificateId: String(existingCertDoc.fields.certificateId ?? existingCertId),
              recipientName: String(existingCertDoc.fields.recipientName ?? ''),
              title: String(existingCertDoc.fields.title ?? reqs.title),
              tier,
              levelLabel: String(existingCertDoc.fields.levelLabel ?? reqs.levelLabel),
              schoolDisplay: String(existingCertDoc.fields.schoolDisplay ?? ''),
              totalPoints: Number(existingCertDoc.fields.totalPoints ?? 0),
              issuedBy: 'ElectroLab 360',
              issuedAt: existingCertDoc.fields.issuedAt ?? existingDates[tier] ?? new Date().toISOString(),
              status: String(existingCertDoc.fields.status ?? 'valid'),
              testingSite: TESTING_SITE,
            },
          });
          return;
        }
      }

      let certId = generateCertId(tier);
      // Guard against rare collision
      for (let i = 0; i < 3; i++) {
        const clash = await fsGetDoc(`publicCertificates/${certId}`).catch(() => null);
        if (!clash) break;
        certId = generateCertId(tier);
      }

      const recipientName = String(profileDoc.fields.fullName ?? '').trim().slice(0, 100);
      const schoolDisplay = formatSchoolForCertificate(String(profileDoc.fields.school ?? ''));
      const totalPoints = computeTierPoints(tier, completedExps, completedTasks, completedProjs);
      const issuedDateIso = new Date().toISOString();

      const nextCertIds = { ...existingIds, [tier]: certId };
      const nextCertDates = { ...existingDates, [tier]: issuedDateIso };

      const certWrite = buildSetWriteWithServerTime(
        `publicCertificates/${certId}`,
        {
          certificateId: certId,
          ownerId: user.uid,
          recipientName,
          title: reqs.title,
          tier,
          levelLabel: reqs.levelLabel,
          schoolDisplay,
          totalPoints,
          issuedBy: 'ElectroLab 360',
          status: 'valid',
          testingSite: TESTING_SITE,
        },
        ['issuedAt']
      );

      const progUpdateFields: Record<string, unknown> = {
        certificateIds: nextCertIds,
        certificateIssuedDates: nextCertDates,
      };
      const progMask = ['certificateIds', 'certificateIssuedDates'];
      const progServerTimes = ['updatedAt'];

      if (tier === 'ALL') {
        progUpdateFields.certificateId = certId;
        progMask.push('certificateId');
        progServerTimes.push('certificateIssuedAt');
      }

      const progWrite = buildSetWriteWithServerTime(
        `learnerProgress/${user.uid}`,
        progUpdateFields,
        progServerTimes,
        progMask
      );

      await fsCommitWrites([certWrite, progWrite], user.idToken);

      res.json({
        alreadyIssued: false,
        certificate: {
          certificateId: certId,
          recipientName,
          title: reqs.title,
          tier,
          levelLabel: reqs.levelLabel,
          schoolDisplay,
          totalPoints,
          issuedBy: 'ElectroLab 360',
          issuedAt: issuedDateIso,
          status: 'valid',
          testingSite: true,
        },
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Could not issue certificate.',
      });
    }
  });

  // --- Protected Compile Route ---

  app.post('/api/compile', requireTestingAccess, async (req: AuthedRequest, res: Response) => {
    const body = req.body as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body.' });
      return;
    }

    const code = body.code;
    const board = typeof body.board === 'string' ? body.board : 'arduino-uno';

    if (typeof code !== 'string') {
      res.status(400).json({ error: 'Code must be a string.' });
      return;
    }
    if (code.length > MAX_CODE_CHARS) {
      res.status(400).json({ error: `Code exceeds ${MAX_CODE_CHARS.toLocaleString()} character limit.` });
      return;
    }
    if (!ALLOWED_BOARDS.has(board)) {
      res.status(400).json({ error: `Unsupported board '${board}'.` });
      return;
    }

    const remoteUrl = (process.env.ARDUINO_COMPILER_URL ?? '').trim();
    if (remoteUrl && isValidCompilerUrl(remoteUrl)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10_000);
      try {
        const endpoint = new URL('/compile', remoteUrl).toString();
        const remoteRes = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, board }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (remoteRes.ok) {
          const data = (await remoteRes.json()) as {
            ok?: boolean;
            hex?: string;
            programBytes?: number;
            ramBytes?: number;
            diagnostics?: { severity: 'error' | 'warning'; line: number; column: number; message: string }[];
          };
          if (typeof data.hex === 'string' && data.hex.length > 0) {
            res.json({
              ok: true,
              mode: 'avr8js-hex',
              board: 'arduino-uno',
              hex: data.hex,
              programBytes: typeof data.programBytes === 'number' ? data.programBytes : data.hex.length,
              maxBytes: 32256,
              ramBytes: typeof data.ramBytes === 'number' ? data.ramBytes : 0,
              maxRamBytes: 2048,
              diagnostics: Array.isArray(data.diagnostics) ? data.diagnostics : [],
              compiledAt: new Date().toISOString(),
            });
            return;
          }
          if (data.ok === false) {
            res.json({
              ok: false,
              mode: 'avr8js-hex',
              board: 'arduino-uno',
              programBytes: 0,
              maxBytes: 32256,
              ramBytes: 0,
              maxRamBytes: 2048,
              diagnostics: Array.isArray(data.diagnostics) ? data.diagnostics : [],
              compiledAt: new Date().toISOString(),
            });
            return;
          }
        }
      } catch {
        clearTimeout(timer);
      }
    }

    const result = compileArduinoSketch(code);
    res.json(result);
  });

  // --- Welcome Email Route (Protected, uses verified token email) ---

  const sentWelcomeEmails = new Set<string>();

  function buildWelcomePayload(rawName: string) {
    const cleanName = rawName.trim().slice(0, 80) || 'Maker';
    const subject = TESTING_SITE ? 'Welcome to ElectroLab 360 (Testing)' : 'Welcome to ElectroLab 360';
    const whatYouCanDo = [
      'Build and test real circuits with Arduino Uno, sensors, LEDs, motors, LCD/OLED, keypad, 74HC595, RTC, and MicroSD.',
      'Use live bench instruments: Multimeter (V), adjustable DC Power Supply, and Mini Oscilloscope.',
      'Complete 60 guided Arduino Learning experiments and 8 capstone projects across Beginner, Basic, Intermediate, and Advanced levels.',
      'Earn print-ready landscape certificates after every level plus the Master "Learning with Arduino" Diploma, each with a public verification ID.',
    ];
    const whatToPrepare = [
      'A desktop or laptop browser with audio enabled to hear buzzer tones and melodies.',
      'If building in real life later: an Arduino Uno R3, USB cable, breadboard, jumper wires, 220Ω resistors, LEDs, push buttons, and a buzzer.',
      'A notebook to jot down sensor readings, quiz takeaways, and project ideas.',
    ];
    const subtitleLabel = TESTING_SITE ? 'ElectroLab 360 · Testing Site' : 'ElectroLab 360';
    const introText = TESTING_SITE
      ? 'Thanks for signing in to the ElectroLab 360 testing site. Your isolated testing workbench and Arduino Learning lab are ready whenever you are.'
      : 'Thanks for signing in to ElectroLab 360. Your circuit workbench and Arduino Learning lab are ready whenever you are.';
    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0; padding:0; background-color:#f8fafc; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color:#0f172a; line-height:1.6;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px; background-color:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:28px;">
            <tr>
              <td>
                <p style="margin:0 0 6px; font-size:12px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#b45309;">${escapeHtml(subtitleLabel)}</p>
                <h1 style="font-size:22px; color:#0f172a; margin:0 0 10px;">Welcome, ${escapeHtml(cleanName)}</h1>
                <p style="margin:0 0 18px; font-size:14px; color:#334155;">${escapeHtml(introText)}</p>
                <h2 style="font-size:14px; margin:20px 0 8px; color:#0f172a;">What you can do here</h2>
                <ul style="margin:0; padding-left:20px; font-size:14px; color:#334155;">
                  ${whatYouCanDo.map((item) => `<li style="margin-bottom:6px;">${escapeHtml(item)}</li>`).join('')}
                </ul>
                <h2 style="font-size:14px; margin:20px 0 8px; color:#0f172a;">What you can prepare</h2>
                <ul style="margin:0; padding-left:20px; font-size:14px; color:#334155;">
                  ${whatToPrepare.map((item) => `<li style="margin-bottom:6px;">${escapeHtml(item)}</li>`).join('')}
                </ul>
                <p style="margin:24px 0 0; font-size:14px; color:#334155;">Happy building,<br />The ElectroLab 360 Team</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
    const text = `${subject}, ${cleanName}.\n\nWhat you can do here:\n${whatYouCanDo.map((x) => `- ${x}`).join('\n')}\n\nWhat you can prepare:\n${whatToPrepare.map((x) => `- ${x}`).join('\n')}\n\nHappy building,\nThe ElectroLab 360 Team`;
    return { cleanName, subject, whatYouCanDo, whatToPrepare, html, text };
  }

  app.post('/api/welcome-email', requireTestingAccess, async (req: AuthedRequest, res: Response) => {
    const email = req.authUser!.email;
    const body = req.body as Record<string, unknown> | null;
    const name = typeof body?.name === 'string' ? body.name : req.authUser!.name || 'Maker';

    const payload = buildWelcomePayload(name);
    const preview = {
      subject: payload.subject,
      recipient: email,
      name: payload.cleanName,
      whatYouCanDo: payload.whatYouCanDo,
      whatToPrepare: payload.whatToPrepare,
    };

    if (sentWelcomeEmails.has(email)) {
      res.json({ sent: true, reason: 'already-sent', preview });
      return;
    }

    const result = await sendEmail({
      to: email,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    });

    if (result.sent) {
      sentWelcomeEmails.add(email);
      res.json({ sent: true, provider: result.provider, reason: 'sent', preview });
      return;
    }

    if (result.provider === 'none') {
      res.json({ sent: false, provider: 'none', reason: 'email-not-configured', preview });
      return;
    }

    res.status(502).json({
      sent: false,
      provider: result.provider,
      reason: result.reason,
      detail: result.detail,
      preview,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ElectroLab 360 TESTING server listening on http://localhost:${PORT} (DB: ${TESTING_DATABASE_ID})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
