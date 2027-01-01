# ElectroLab 360 — Student App Export & Setup Guide

Use this guide when copying this tested codebase into your **Student AI Studio project** (`https://electrolab360.ai.studio`).

> **Important:** Keep your Student project's own `firebase-applet-config.json` (which points to `ai-studio-eb35c855-ff34-42f9-b05e-345367064e22`). Do **not** overwrite it with the testing database ID (`ai-studio-electrolab360tes-...`).

---

## Step 1: Export / Copy Code to Your Student Project
1. Export/download this tested project (via **GitHub Sync** or **Download App** in the top-right AI Studio menu), and upload/pull the code into your Student project (`https://electrolab360.ai.studio`), **keeping the Student project's `firebase-applet-config.json` intact**.

---

## Step 2: Paste This Prompt Into Your Student AI Studio Chat

Copy everything inside the box below and paste it into your **Student App (`electrolab360.ai.studio`)** AI Studio chat so it switches from **Testing Mode** to **Student Production Mode** (where any verified Google user can join as a student, and **Admin Block / Remove & Block** blocks students directly):

```text
Convert this imported codebase from Testing Site mode to the live Student App mode while keeping my existing student firebase-applet-config.json (ai-studio-eb35c855-ff34-42f9-b05e-345367064e22) untouched:

1. In `src/lib/testingConfig.ts`:
   - Set `export const TESTING_SITE = false;`
   - Set `EXPECTED_TESTING_DB_ID` to `'ai-studio-eb35c855-ff34-42f9-b05e-345367064e22'`.

2. Open student access while enforcing Admin Block / Remove & Block on students:
   - In `server/firebaseServer.ts` (`evaluateUserAccess`): allow any `emailVerified` user where `!isBlocked` (do NOT require the `testers` allowlist). If `isBlocked` is true, return `allowed: false, isBlocked: true, blockReason`.
   - In `firestore.rules`: change `hasTestingAccess()` so any verified signed-in user who is NOT in `/blockedUsers/$(request.auth.uid)` has access:
     `return isAdmin() || (isEmailVerified() && !isBlocked(request.auth.uid));`
   - Keep `/blockedUsers/{userId}` rules so only `isAdmin()` can create, update, delete, or list blocks, and owners can read their own block status.
   - In `isValidPublicCertificate`, allow `data.testingSite == false`.
   - Deploy the updated `firestore.rules` to the student Firebase database.

3. In `server.ts`:
   - Set `testingSite: false` on `/api/health` and when issuing certificates.
   - Keep `POST /api/admin/users/:uid/block` and `DELETE /api/admin/users/:uid` (Remove & Block) writing to `blockedUsers/${uid}` so both Block and Remove block the student account in the student database until Unblocked by the admin.

4. Clean up Student-facing wording:
   - Ensure `src/components/TestingBanner.tsx` stays hidden on the student app (`TESTING_SITE === false`).
   - In `src/components/AccessRestricted.tsx`, when a student is blocked, show "Account blocked — Your account has been blocked by the administrator" (no mention of "testing site" or "testing database").
   - In `src/components/AdminPanel.tsx`, replace "testing database" wording with "student database".

5. Run build and lint checks, then help me publish to https://electrolab360.ai.studio.
```
