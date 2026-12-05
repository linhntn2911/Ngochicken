# Research: Customer Menu and Cart

## Decision 1: Silent anonymous customer session identity

**Decision**: When a customer opens a valid table QR, obtain a stable `sessionId` silently via
`getAnonymousSessionId()`: if `auth.currentUser` exists (and is anonymous or non-staff), use its
`uid`; otherwise call `signInAnonymously(auth)`. If Firebase Auth is unavailable in isolated tests,
fall back to a per-browser `sessionStorage` UUID.

**Rationale**: Gives each customer a stable identity across browser reloads without showing any
login form, and prepares the exact `customerUid` needed by Feature 06 (`createOrder`).

## Decision 2: Scoped `localStorage` cart key

**Decision**: Persist the temporary cart under `ngochicken:cart:${sessionId}:${tableId}`.

**Rationale**: Prevents two different sessions or two different tables from overwriting each other
(`FR-008`, `SC-005`) while surviving accidental page refreshes.

## Decision 3: Cart line-item identity `(menuItemId, sizeLabel)`

**Decision**: Identify each cart line by `lineKey = sizeLabel ? "${menuItemId}::${sizeLabel}" : menuItemId`.
Adding `Trà chanh (M)` and `Trà chanh (L)` creates two separate cart lines with their respective
prices (`10.000đ` and `15.000đ`).

**Rationale**: Keeps quantity and pricing accurate for Ngô Chicken's M/L drinks (`FR-005`, `SC-003`).

## Decision 4: Live catalog reconciliation

**Decision**: Reconcile `CartItem[]` against the live `usePublicMenu()` items whenever catalog data
updates: update `isAvailable` (false if item became unavailable or was removed/hidden) and refresh
`unitPriceVnd` to current menu prices. If `hasUnavailableItems` is true or `items.length === 0`, the
submit/continue action is disabled with a clear Vietnamese warning (`FR-009`, `FR-010`).
