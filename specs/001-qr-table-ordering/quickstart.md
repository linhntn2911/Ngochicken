# Quickstart Validation Guide

This guide validates the completed feature end to end. It does not replace implementation tasks.

## Prerequisites

- Node.js 22 LTS (at least the version required by the selected Vite release)
- npm
- Java runtime supported by the Firebase Local Emulator Suite
- Firebase CLI
- A modern Chromium-based browser for automated browser tests

## Initial Setup

From the repository root after implementation dependencies exist:

```powershell
npm install
npm --prefix functions install
Copy-Item .env.example .env.local
```

Use only local emulator configuration in `.env.local`. Never commit production credentials. Public
web configuration is not an authorization secret, but service-account keys and CLI tokens must never
be placed in the frontend or repository.

## Start Local Services

Terminal 1:

```powershell
firebase emulators:start --only auth,firestore,functions,storage,hosting
```

Terminal 2:

```powershell
npm run dev
```

Seed local data through the project seed command:

```powershell
npm run seed:emulator
```

Expected seed data:

- One admin account
- At least two active tables and one inactive table
- At least two active categories
- Available and unavailable menu items
- No production data

## Automated Validation

Run static checks and tests:

```powershell
npm run typecheck
npm run lint
npm test
npm run test:rules
npm run test:integration
npm run test:e2e
npm run build
```

Expected outcome: every command exits successfully; rule tests confirm guest/admin isolation;
the production build completes without unresolved environment values.

## Scenario 1: Customer QR to New Order

1. Open the seeded QR URL for an active table in a private browser context.
2. Confirm the table label and Vietnamese menu appear.
3. Add two available items, change quantity and add a note.
4. Submit once, then immediately trigger a retry with the same request key.
5. Confirm one order exists, total matches current catalog prices and status is `new`.
6. Confirm the customer can open that order but a second private browser cannot.

**Pass condition**: One correctly priced order and one initial status event exist; no duplicate order
is created and no other anonymous session can read it.

## Scenario 2: Admin Confirmation and Rejection

1. Sign in as admin and find the new order by table/order code.
2. Confirm it and verify it appears in the active processing list.
3. Create another order and reject it without a reason.
4. Confirm the first rejection attempt is blocked; add a reason and retry.
5. Verify the customer sees the reason.

**Pass condition**: Only allowed transitions succeed and both transitions append audit/status events.

## Scenario 3: Admin Order Preparation Lifecycle

1. Sign in as admin.
2. Open the confirmed order.
3. Move it through `preparing`, `ready` and `completed`.
4. Attempt to move it backwards.
5. Watch the customer page throughout.

**Pass condition**: Customer updates appear within the target delay; the backward transition is denied;
the completed order leaves the active queue but remains in history.

## Scenario 4: Menu and Table Administration

1. Sign in as admin and create a category and menu item with an optimized image.
2. Verify the item appears on the customer menu.
3. Disable it and verify new carts cannot add it.
4. Create a table, download/open its QR and verify the correct table context.
5. Disable the table and verify order submission is blocked.

**Pass condition**: Customer behavior tracks admin changes and each administrative write has an audit
event.

## Scenario 5: Review and Reports

1. As the owner of a completed order, submit a rating and optional comment.
2. Submit again and confirm the duplicate is rejected.
3. Open admin reports for the order date.
4. Compare completed count, revenue, average value and item quantities with the completed orders.

**Pass condition**: Exactly one review exists and report totals match completed order snapshots.

## Scenario 6: Responsive and Vietnamese UI

Test customer routes at 360 px and 430 px widths, and admin routes at tablet and desktop widths.
Use keyboard-only navigation for staff forms and order actions.

**Pass condition**:

- No primary control is hidden or overlapped.
- Focus is visible and form labels are associated with controls.
- Loading, empty, error and success states are understandable in Vietnamese.
- No unexpected English interface string remains.

## Production Readiness Check

Before first deploy:

```powershell
firebase emulators:exec --only auth,firestore,functions,storage "npm run verify"
npm run build
firebase deploy --only firestore:rules,firestore:indexes,storage,functions,hosting
```

Also verify usage alerts, least-privilege staff accounts, production rules, image limits, environment
configuration and rollback instructions. Deployment is not complete until the QR-to-completed-order
manual scenario passes against the deployed test environment.
