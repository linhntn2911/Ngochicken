# Quickstart: Staff Authentication and Roles

## Prerequisites

- Node.js 22 LTS + npm
- Java runtime + Firebase CLI (for Emulator Suite & `test:rules`)
- `.env.local` configured from `.env.example`

## Local Seed Data (`database/init/users.init.json`)

For local emulator testing, seed:
- 1 active admin account (`role: "admin"`, `isActive: true`)
- 1 disabled admin account (`role: "admin"`, `isActive: false`)
- 1 anonymous customer session (no `users/{uid}` document)

## Automated Validation

```powershell
npm run verify
firebase emulators:exec --only auth,firestore "npm run test:rules"
```

Expected outcome:
- Unit & component tests pass for login validation, safe error mapping, `AdminLoginPage`, and `RequireAdmin` (no premature flash on `loading`).
- Rules tests prove:
  - Active admin can read own `users/{uid}` profile.
  - Unauthenticated, anonymous customer, and other users cannot read `users/{uid}`.
  - No user can create, update, or delete `users/{uid}` (self role-escalation or self-reactivation blocked).

## Manual Validation Scenarios

1. Open `/admin` while signed out → redirected to `/staff/login` without seeing admin layout.
2. Enter wrong password → Vietnamese error message shown, no technical details.
3. Sign in with disabled account → denied access with clear Vietnamese message.
4. Sign in with active admin → redirected to `/admin` (shows table map & admin display name).
5. Refresh `/admin/tables` → brief loading state, then stays on `/admin/tables`.
6. Click **Đăng xuất** → returned to `/staff/login`; visiting `/admin` again redirects back to `/staff/login`.
7. Open `/?table=ban-01` → customer page opens normally without requiring login.
