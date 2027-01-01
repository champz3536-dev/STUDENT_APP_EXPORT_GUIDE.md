# ElectroLab 360 (TESTING) Security Specification

Target database ONLY: `ai-studio-electrolab360tes-6a8df861-a0c3-46a5-b40d-95df58272c72`

## 1. Data Invariants

1. **Admin Authority**:
   - Only `electrolab360@gmail.com` with `request.auth.token.email_verified == true` satisfies `isAdmin()`.
   - Firebase Auth user accounts are shared with the student site and are never deleted, disabled, or edited.
2. **Allowlist & Block Enforcement (`hasTestingAccess()`)**:
   - Only the admin and verified emails listed in `/testers/{emailKey}` (and absent from `/blockedUsers/{uid}`) may read/write user data or projects on this testing database.
   - Blocking or removing a user affects only documents inside this testing database.
3. **Admin Preview & Immutability**:
   - Admin previews of experiments, capstone projects, user projects, and certificates do not create or unlock learner records.
4. **Under-18 Parent/Guardian Consent (Parent Google Sign-In)**:
   - Email-code verification and `consentRecords` writes are disabled (`allow create, update: if false`).
   - Saving a `/learnerProfiles/{uid}` document with `age < 18` requires `isMinor == true`, `guardianConsent == true`, `guardianName`, `guardianEmail == request.auth.token.email`, `guardianRelationship`, `consentMethod == 'parent-google-signin'`, and server-timestamped `consentVerifiedAt`.
   - Certificates always display `fullName` (the child's name), never `guardianName`.
5. **Certificates & Public Verification**:
   - `/publicCertificates/{certId}` can only be created when `/learnerProgress/{uid}` actually contains all required experiments and capstone projects for that tier (`L1`–`L4` or `ALL`), and `recipientName`/`schoolDisplay` match the learner profile.
   - Public verification supports exact-ID `get` only; `list` is restricted to admin.
6. **Default Deny**:
   - Any unmatched path is denied by the global catch-all rule.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Scenario | Collection | Payload / Operation | Expected Result |
|---|-----------------|------------|---------------------|-----------------|
| 1 | Unauthenticated read | `/projects/p1` | `get` with `auth == null` | `PERMISSION_DENIED` |
| 2 | Non-tester read/write | `/projects/p1` | Valid user email not in `/testers` | `PERMISSION_DENIED` |
| 3 | Blocked tester access | `/learnerProgress/u1` | Listed tester present in `/blockedUsers/u1` | `PERMISSION_DENIED` |
| 4 | Spoofed admin email | `/testers/t1` | `email: 'electrolab360@gmail.com'`, `email_verified: false` | `PERMISSION_DENIED` |
| 5 | Non-admin adding tester | `/testers/t1` | Tester creates own allowlist entry | `PERMISSION_DENIED` |
| 6 | Non-admin blocking user | `/blockedUsers/u2` | Tester creates block doc | `PERMISSION_DENIED` |
| 7 | Minor profile without consent | `/learnerProfiles/u1` | `age: 14`, `guardianConsent: false` or missing | `PERMISSION_DENIED` |
| 8 | Minor spoofing parent email | `/learnerProfiles/u1` | `age: 12`, `guardianEmail != request.auth.token.email` | `PERMISSION_DENIED` |
| 9 | Legacy consentRecords write | `/consentRecords/u1` | Client `create` or `update` | `PERMISSION_DENIED` |
| 10 | Public certificate scraping | `/publicCertificates` | Unauthenticated or student `list` query | `PERMISSION_DENIED` |
| 11 | Shadow / ghost field on project | `/projects/p2` | Valid fields + `{ isAdmin: true }` | `PERMISSION_DENIED` |
| 12 | Cross-user profile read | `/users/victim_uid` | `get` by non-admin tester | `PERMISSION_DENIED` |

## 3. Rule Verification Strategy

Every invariant above maps directly to explicit checks in `firestore.rules` (audited via `@firebase/eslint-plugin-security-rules`) and matching checks in `server.ts` API endpoints forwarding the caller's verified Firebase ID token.
