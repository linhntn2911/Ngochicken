# Quickstart: Project Foundation

This guide validates the foundation after implementation. It does not include authentication, menu,
QR or order data.

## Prerequisites

- Node.js 22.12 or later in the Node 22 LTS line
- npm
- Java runtime supported by the Firebase Local Emulator Suite
- Firebase CLI for local emulator and hosting checks
- Chromium browser available for Playwright

Confirm tools:

```powershell
node --version
npm --version
firebase --version
java -version
```

## Install

From `D:\ngochicken` after implementation files exist:

```powershell
npm install
Copy-Item .env.example .env.local
```

Fill only browser-safe local values in `.env.local` and enable local emulator mode. Do not place
service-account JSON, private keys or CLI tokens in any `VITE_` variable.

## Run Locally

Terminal 1:

```powershell
firebase emulators:start --only auth,firestore,storage,hosting
```

Terminal 2:

```powershell
npm run dev
```

Open the local URL printed by the development server.

## Manual Route Validation

Open and refresh each URL directly:

```text
/
/admin
/a-route-that-does-not-exist
```

Expected results:

- `/` shows the Vietnamese public foundation page.
- `/admin` shows only the safe admin placeholder shell.
- Unknown routes show the Vietnamese not-found page.
- Direct refresh does not return a server 404.
- No route displays mock menu, order or user data.

## Responsive and Accessibility Validation

Inspect the public layout at 360 px and 430 px; staff layouts at 768 px and 1280 px.

Verify:

- No primary control overlaps or leaves the viewport.
- Vietnamese text has correct glyphs and readable line height.
- Keyboard navigation reaches all interactive controls in a logical order.
- Focus is visible.
- Skip-to-content works.
- Loading, empty and error samples have meaningful Vietnamese labels.
- 200% zoom and reduced-motion preference do not break essential interactions.

## Configuration Failure Validation

1. Stop the development server.
2. Remove one required value from `.env.local`.
3. Start the server again.
4. Confirm the error identifies the missing key but does not print configuration values.
5. Restore the value.
6. Set production mode with emulator mode enabled and run the production verification.
7. Confirm the verification fails before deployment.

## Automated Quality Gate

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
npm run verify
```

Expected outcome: all commands exit successfully with valid configuration. Foundation component tests
cover route shells, shared UI states, error boundary and config validation. Browser tests cover direct
route reload, target widths and keyboard focus.

## Production Preview

```powershell
npm run build
npm run preview
```

Open the preview URL and repeat the route validation. Inspect the production output to ensure it does
not contain emulator hosts, service-account material or development-only error details.

## Firebase Hosting Validation

Use a non-production Firebase test project first:

```powershell
firebase emulators:exec --only auth,firestore,storage,hosting "npm run verify"
firebase hosting:channel:deploy foundation-preview
```

Expected outcome:

- Preview channel opens every client route correctly.
- Initial Firestore and Storage client access is denied.
- No authentication, menu, QR, cart or order behavior exists yet.

## Definition of Done

The feature is ready for `003-staff-auth-roles` only when:

- All quality commands pass.
- Manual route, responsive and accessibility checks pass.
- Production build and hosting preview work on direct route refresh.
- Invalid configuration fails safely.
- Initial data rules deny access.
- The source contains no business feature implementation outside this foundation scope.
