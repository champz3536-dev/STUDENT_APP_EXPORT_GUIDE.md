import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Ban,
  CheckCircle2,
  Eye,
  FolderOpen,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { authedFetch } from '../lib/apiClient';
import { ADMIN_EMAIL, EXPECTED_TESTING_DB_ID, TESTING_SITE } from '../lib/testingConfig';
import { loadAdminOverviewViaClientSdk } from '../services/adminService';
import type { CircuitPart, CircuitWire } from '../types/project';

export interface AdminPreviewProject {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  board: 'arduino-uno';
  code: string;
  circuitParts: CircuitPart[];
  circuitWires: CircuitWire[];
  updatedAt: string | null;
}

interface AdminUserRow {
  uid: string;
  email: string;
  displayName: string;
  age: number | null;
  school: string | null;
  isMinor: boolean;
  guardianConsent: boolean;
  guardianName: string | null;
  guardianEmail: string | null;
  guardianRelationship: string | null;
  consentVerifiedAt: string | null;
  isAdmin: boolean;
  isTester: boolean;
  isBlocked: boolean;
  blockReason: string | null;
  projectCount: number;
  completedExperiments: number;
  completedProjects: number;
  totalPoints: number;
  createdAt: string | null;
  updatedAt: string | null;
}

interface AdminTesterRow {
  key: string;
  email: string;
  note: string;
  addedBy: string;
  createdAt: string | null;
}

interface AdminCertRow {
  certificateId: string;
  ownerId: string;
  recipientName: string;
  title: string;
  tier: string;
  levelLabel: string;
  schoolDisplay: string;
  totalPoints: number;
  issuedBy: string;
  issuedAt: string | null;
  status: string;
}

interface AdminPanelProps {
  onBack: () => void;
  onPreviewProject: (project: AdminPreviewProject) => void;
  onOpenLearningPreviews: () => void;
  onOpenVerify: (certId?: string) => void;
}

export function AdminPanel({
  onBack,
  onPreviewProject,
  onOpenLearningPreviews,
  onOpenVerify,
}: AdminPanelProps) {
  const [tab, setTab] = useState<'users' | 'testers' | 'projects' | 'certificates'>('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [testers, setTesters] = useState<AdminTesterRow[]>([]);
  const [projects, setProjects] = useState<AdminPreviewProject[]>([]);
  const [certificates, setCertificates] = useState<AdminCertRow[]>([]);

  const [newTesterEmail, setNewTesterEmail] = useState('');
  const [newTesterNote, setNewTesterNote] = useState('');
  const [removeTarget, setRemoveTarget] = useState<AdminUserRow | null>(null);
  const [blockTarget, setBlockTarget] = useState<AdminUserRow | null>(null);
  const [blockReason, setBlockReason] = useState('');

  const [warnings, setWarnings] = useState<string[]>([]);
  const [diagnostics, setDiagnostics] = useState<Record<string, string | boolean> | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    setWarnings([]);
    setDiagnostics(null);
    try {
      const clientData = await loadAdminOverviewViaClientSdk();
      setUsers(clientData.users);
      setTesters(clientData.testers);
      setProjects(clientData.projects);
      setCertificates(clientData.certificates);

      if (clientData.warnings.length === 0) {
        return;
      }

      const combinedWarnings = [...clientData.warnings];
      if (clientData.clientOwnUserProbe) {
        combinedWarnings.push(`Client SDK GET own users/{uid}: ${clientData.clientOwnUserProbe}`);
      }

      try {
        const res = await authedFetch('/api/admin/overview');
        const serverData = await res.json();
        if (res.ok) {
          const serverWarnings = Array.isArray(serverData.warnings) ? (serverData.warnings as string[]) : [];
          if (serverWarnings.length === 0) {
            setUsers(Array.isArray(serverData.users) ? serverData.users : clientData.users);
            setTesters(Array.isArray(serverData.testers) ? serverData.testers : clientData.testers);
            setProjects(Array.isArray(serverData.projects) ? serverData.projects : clientData.projects);
            setCertificates(Array.isArray(serverData.certificates) ? serverData.certificates : clientData.certificates);
            return;
          }
          if (serverData.diagnostics && typeof serverData.diagnostics === 'object') {
            setDiagnostics(serverData.diagnostics as Record<string, string | boolean>);
          }
        }
      } catch {
        // Keep client SDK warnings visible
      }

      setWarnings(combinedWarnings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load admin panel.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleAddTester = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusyKey('add-tester');
    try {
      const res = await authedFetch('/api/admin/testers', {
        method: 'POST',
        body: JSON.stringify({
          email: newTesterEmail.trim(),
          note: newTesterNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not add tester.');
      setNewTesterEmail('');
      setNewTesterNote('');
      setNotice(`Added ${data.email} to ${TESTING_SITE ? 'testers on this testing database' : 'the approved list'}.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add tester.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveTester = async (key: string, email: string) => {
    setError(null);
    setNotice(null);
    setBusyKey(`rm-tester-${key}`);
    try {
      const res = await authedFetch(`/api/admin/testers/${encodeURIComponent(key)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not remove tester.');
      setNotice(`Removed ${email} from the allowlist.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove tester.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmBlock = async () => {
    if (!blockTarget) return;
    setError(null);
    setNotice(null);
    setBusyKey(`block-${blockTarget.uid}`);
    try {
      const res = await authedFetch(`/api/admin/users/${encodeURIComponent(blockTarget.uid)}/block`, {
        method: 'POST',
        body: JSON.stringify({
          email: blockTarget.email,
          reason: blockReason.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not block user.');
      setNotice(
        `Blocked ${blockTarget.email || blockTarget.uid} in the ${TESTING_SITE ? 'testing database only' : 'student database'}.`
      );
      setBlockTarget(null);
      setBlockReason('');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not block user.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleUnblock = async (userRow: AdminUserRow) => {
    setError(null);
    setNotice(null);
    setBusyKey(`unblock-${userRow.uid}`);
    try {
      const res = await authedFetch(`/api/admin/users/${encodeURIComponent(userRow.uid)}/block`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not unblock user.');
      setNotice(`Unblocked ${userRow.email || userRow.uid} on the ${TESTING_SITE ? 'testing site' : 'student site'}.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not unblock user.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setError(null);
    setNotice(null);
    setBusyKey(`rm-user-${removeTarget.uid}`);
    try {
      const res = await authedFetch(`/api/admin/users/${encodeURIComponent(removeTarget.uid)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not remove user data.');
      setNotice(
        `Removed ${removeTarget.email || removeTarget.uid}'s data and blocked their account in this database (click Unblock anytime to restore access). Firebase Auth login was untouched.`
      );
      setRemoveTarget(null);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove user.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleCertStatus = async (cert: AdminCertRow) => {
    const nextStatus = cert.status === 'valid' ? 'revoked' : 'valid';
    setError(null);
    setNotice(null);
    setBusyKey(`cert-${cert.certificateId}`);
    try {
      const res = await authedFetch(
        `/api/admin/certificates/${encodeURIComponent(cert.certificateId)}/status`,
        {
          method: 'POST',
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update certificate status.');
      setNotice(`Certificate ${cert.certificateId} marked ${nextStatus}.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update certificate.');
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Dashboard
            </button>
            <span className="text-slate-300">/</span>
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="w-4 h-4 text-sky-700 shrink-0" />
              <h1 className="font-display text-lg font-semibold text-slate-900 truncate">
                Admin Panel
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenLearningPreviews}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-lg whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              Admin Previews
            </button>
            <button
              type="button"
              onClick={() => void loadOverview()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-800">
              Admin only · {ADMIN_EMAIL}
            </p>
            <p className="text-xs text-slate-600">
              Database: <code className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">{EXPECTED_TESTING_DB_ID}</code>
            </p>
            <p className="text-xs text-slate-500">
              {TESTING_SITE
                ? 'Block and Remove actions affect only this testing database. Shared Firebase Auth login accounts are never edited, disabled, or deleted.'
                : 'Block and Remove & Block enforce access directly on this student database. Shared Firebase Auth login accounts are never edited or deleted.'}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center shrink-0">
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] text-slate-500">Users</p>
              <p className="font-display text-lg font-bold text-slate-900 tabular-nums">{users.length}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] text-slate-500">Testers</p>
              <p className="font-display text-lg font-bold text-slate-900 tabular-nums">{testers.length}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] text-slate-500">Projects</p>
              <p className="font-display text-lg font-bold text-slate-900 tabular-nums">{projects.length}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] text-slate-500">Certs</p>
              <p className="font-display text-lg font-bold text-slate-900 tabular-nums">{certificates.length}</p>
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}
        {warnings.length > 0 && (
          <div role="alert" className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
              Some {TESTING_SITE ? 'testing' : 'student'} database collections could not be read:
            </p>
            <ul className="list-disc pl-5 space-y-0.5 font-mono text-[11px] break-all">
              {warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
            {diagnostics && (
              <div className="pt-2 border-t border-amber-200/80 font-mono text-[11px] space-y-0.5">
                <p className="font-sans font-semibold text-amber-900">Token diagnostics (no secrets shown):</p>
                {Object.entries(diagnostics).map(([k, v]) => (
                  <p key={k}>
                    {k}: {String(v)}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
        {notice && (
          <div role="status" className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
            <span>{notice}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
          {(
            [
              { id: 'users', label: `Users (${users.length})`, Icon: Users },
              { id: 'testers', label: `Testers (${testers.length})`, Icon: UserCheck },
              { id: 'projects', label: `All Projects (${projects.length})`, Icon: FolderOpen },
              { id: 'certificates', label: `Issued Certificates (${certificates.length})`, Icon: Award },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                tab === id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Users tab */}
        {tab === 'users' && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden overflow-x-auto">
            {loading ? (
              <p className="p-6 text-sm text-slate-500">
                Loading {TESTING_SITE ? 'testing' : 'student'} database users...
              </p>
            ) : users.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No users stored in this {TESTING_SITE ? 'testing' : 'student'} database yet.
              </p>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="py-3 px-4 font-semibold">User</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold">Age / Consent</th>
                    <th className="py-3 px-4 font-semibold">Progress</th>
                    <th className="py-3 px-4 font-semibold text-right">
                      {TESTING_SITE ? 'Actions (Testing DB only)' : 'Actions (Student DB)'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.uid} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{u.displayName}</p>
                        <p className="text-slate-600">{u.email || u.uid}</p>
                        {u.school && <p className="text-[11px] text-slate-400">{u.school}</p>}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {u.isAdmin && (
                            <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 font-semibold">
                              Admin
                            </span>
                          )}
                          {!u.isAdmin && (TESTING_SITE ? u.isTester : !u.isBlocked) && (
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-semibold">
                              {TESTING_SITE ? 'Tester' : 'Student'}
                            </span>
                          )}
                          {!u.isAdmin && TESTING_SITE && !u.isTester && (
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                              Not listed
                            </span>
                          )}
                          {u.isBlocked && (
                            <span className="px-2 py-0.5 rounded bg-red-100 text-red-900 font-semibold">
                              Blocked
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {u.age !== null ? (
                          <div>
                            <span>Age {u.age}</span>
                            {u.isMinor && (
                              <p className={`text-[11px] ${u.guardianConsent ? 'text-emerald-700' : 'text-red-700'}`}>
                                {u.guardianConsent
                                  ? `Parent consent: ${u.guardianName ? `${u.guardianName} ` : ''}${u.guardianEmail ? `(${u.guardianEmail})` : ''}${
                                      u.consentVerifiedAt
                                        ? ` · ${new Date(u.consentVerifiedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                                        : ''
                                    }`
                                  : 'Consent missing'}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">No learner profile</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 tabular-nums">
                        <p>{u.projectCount} proj · {u.completedExperiments}/60 exp</p>
                        <p className="text-[11px] text-slate-500">{u.totalPoints} pts</p>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {u.isAdmin ? (
                          <span className="text-[11px] text-slate-400">Protected</span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            {u.isBlocked ? (
                              <button
                                type="button"
                                disabled={busyKey === `unblock-${u.uid}`}
                                onClick={() => void handleUnblock(u)}
                                className="px-2.5 py-1.5 rounded-md border border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold hover:bg-emerald-100"
                              >
                                Unblock
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setBlockTarget(u);
                                  setBlockReason('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-amber-300 bg-amber-50 text-amber-900 font-semibold hover:bg-amber-100"
                              >
                                <Ban className="w-3 h-3" />
                                Block
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setRemoveTarget(u)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-red-200 bg-red-50 text-red-800 font-semibold hover:bg-red-100"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Testers tab */}
        {tab === 'testers' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddTester}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row gap-3 items-end"
            >
              <div className="flex-1 w-full">
                <label htmlFor="tester-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Tester Google email
                </label>
                <input
                  id="tester-email"
                  type="email"
                  required
                  value={newTesterEmail}
                  onChange={(e) => setNewTesterEmail(e.target.value)}
                  placeholder="tester@example.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                />
              </div>
              <div className="flex-1 w-full">
                <label htmlFor="tester-note" className="block text-xs font-semibold text-slate-700 mb-1">
                  Note (optional)
                </label>
                <input
                  id="tester-note"
                  type="text"
                  maxLength={200}
                  value={newTesterNote}
                  onChange={(e) => setNewTesterNote(e.target.value)}
                  placeholder="e.g. Teacher reviewer"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                />
              </div>
              <button
                type="submit"
                disabled={busyKey === 'add-tester'}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Add Tester
              </button>
            </form>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="py-3 px-4 font-semibold">Allowed Email</th>
                    <th className="py-3 px-4 font-semibold">Note</th>
                    <th className="py-3 px-4 font-semibold">Role</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="bg-sky-50/40">
                    <td className="py-3 px-4 font-semibold text-slate-900">{ADMIN_EMAIL}</td>
                    <td className="py-3 px-4 text-slate-600">Built-in sole administrator</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 font-semibold">
                        Admin
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400">Always allowed</td>
                  </tr>
                  {testers.map((t) => (
                    <tr key={t.key} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-medium text-slate-900">{t.email}</td>
                      <td className="py-3 px-4 text-slate-600">{t.note || '—'}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-semibold">
                          Tester
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          disabled={busyKey === `rm-tester-${t.key}`}
                          onClick={() => void handleRemoveTester(t.key, t.email)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-red-200 bg-red-50 text-red-800 font-semibold hover:bg-red-100"
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                  {testers.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-5 px-4 text-center text-slate-500">
                        No extra testers listed yet. Only {ADMIN_EMAIL} can access this site until you add testers above.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* All projects tab (Admin Preview read-only) */}
        {tab === 'projects' && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden overflow-x-auto">
            {projects.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No projects saved in this testing database yet.</p>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="py-3 px-4 font-semibold">Project</th>
                    <th className="py-3 px-4 font-semibold">Owner UID</th>
                    <th className="py-3 px-4 font-semibold">Parts</th>
                    <th className="py-3 px-4 font-semibold text-right">Preview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {projects.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{p.name}</p>
                        <p className="text-slate-500 truncate max-w-xs">{p.description || '—'}</p>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">{p.ownerId}</td>
                      <td className="py-3 px-4 text-slate-600 tabular-nums">{p.circuitParts.length}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onPreviewProject(p)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-50 border border-amber-300 text-amber-950 font-semibold hover:bg-amber-100"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Admin Preview
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Certificates tab */}
        {tab === 'certificates' && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden overflow-x-auto">
            {certificates.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No certificates have been issued yet on this {TESTING_SITE ? 'testing' : 'student'} database. Verify IDs (like <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">EL360-L1-XXXX-XXXX</code>) are generated automatically only after a learner completes a level or the full course and claims their certificate.
              </p>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="py-3 px-4 font-semibold">Certificate ID</th>
                    <th className="py-3 px-4 font-semibold">Recipient</th>
                    <th className="py-3 px-4 font-semibold">Tier / Points</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {certificates.map((c) => (
                    <tr key={c.certificateId} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono font-semibold text-slate-900">
                        {c.certificateId}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{c.recipientName}</p>
                        {c.schoolDisplay && (
                          <p className="text-[11px] text-slate-500">School / Institute: {c.schoolDisplay}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 tabular-nums">
                        {c.tier} · {c.totalPoints} pts
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            c.status === 'valid'
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-red-100 text-red-900'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenVerify(c.certificateId)}
                            className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50"
                          >
                            Check Page
                          </button>
                          <button
                            type="button"
                            disabled={busyKey === `cert-${c.certificateId}`}
                            onClick={() => void handleToggleCertStatus(c)}
                            className="px-2.5 py-1.5 rounded-md border border-amber-300 bg-amber-50 text-amber-900 font-semibold hover:bg-amber-100"
                          >
                            {c.status === 'valid' ? 'Revoke' : 'Restore'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>

      {/* Block confirmation dialog */}
      {blockTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {TESTING_SITE ? 'Block user on testing site?' : 'Block student account?'}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {TESTING_SITE ? (
                <>
                  Blocks <strong>{blockTarget.email || blockTarget.uid}</strong> only inside this testing database. Their shared Firebase Auth login account will not be touched.
                </>
              ) : (
                <>
                  Immediately blocks <strong>{blockTarget.email || blockTarget.uid}</strong> from accessing the student app until you click Unblock. Their Google login account is not modified.
                </>
              )}
            </p>
            <div>
              <label htmlFor="block-reason" className="block text-xs font-semibold text-slate-700 mb-1">
                Reason (optional)
              </label>
              <input
                id="block-reason"
                type="text"
                maxLength={300}
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder={TESTING_SITE ? 'e.g. Testing finished' : 'e.g. Account suspended by admin'}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBlockTarget(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyKey === `block-${blockTarget.uid}`}
                onClick={() => void handleConfirmBlock()}
                className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg"
              >
                {TESTING_SITE ? 'Block on Testing DB' : 'Block Student'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove confirmation dialog */}
      {removeTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Remove &amp; block user?
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Deletes <strong>{removeTarget.email || removeTarget.uid}</strong>&apos;s profile, projects, progress, consent record, certificates, and tester entry from this database <strong>and keeps their account blocked</strong> until you click Unblock. Their shared Firebase Auth login is NOT deleted.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRemoveTarget(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyKey === `rm-user-${removeTarget.uid}`}
                onClick={() => void handleConfirmRemove()}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Remove &amp; Block
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
