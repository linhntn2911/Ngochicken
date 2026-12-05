# Research: Order Placement

## Decision 1: Atomic Firestore Transaction with Authoritative Re-read

**Decision**: Implement `placeOrder` inside a Firestore `runTransaction` in `FirestoreOrderRepository`
that:
1. Ensures an authenticated Firebase identity exists (via `signInAnonymously` if needed).
2. Reads `orderIdempotency/{customerUid}_{idempotencyKey}` first; if it exists, reads and returns
   the existing `orders/{orderId}`.
3. Reads `tables/{tableId}` and verifies `isActive === true` and `qrToken` matches.
4. Reads each referenced `menuItems/{itemId}` and `categories/{categoryId}`, verifying
   `isActive && isVisible && isAvailable`, resolves the authoritative price (including `M`/`L`
   variants), builds immutable `OrderItem` snapshots, and computes `totalAmountVnd`.
5. Atomically writes `orders/{orderId}` (`status: 'new'`), `orders/{orderId}/statusEvents/{eventId}`
   (`fromStatus: null`, `toStatus: 'new'`), and `orderIdempotency/{customerUid}_{idempotencyKey}`.

**Rationale**: Works immediately with the local Auth + Firestore Emulator Suite (`npm run emulators`)
while maintaining full transaction atomicity, idempotency, and zero trust in browser-supplied totals
(`FR-004`, `FR-006`, `FR-007`).

## Decision 2: Client `idempotencyKey` Lifecycle

**Decision**: `usePlaceOrder` generates one `idempotencyKey` per pending checkout attempt and
keeps that exact key if submission fails due to network error, only rotating to a new key after a
confirmed order succeeds (and the cart is cleared).

**Rationale**: Guarantees double-clicks and network retries produce at most one order (`SC-002`).

## Decision 3: Owner-Only Read Isolation in `firestore.rules`

**Decision**: `orders/{orderId}` allows `read` only when `isActiveAdmin()` or
`request.auth.uid == resource.data.customerUid`. Other anonymous identities (even at the same
table) are denied (`SC-005`). `update` and `delete` remain denied for all customers.
