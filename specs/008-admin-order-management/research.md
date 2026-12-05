# Research: Admin Order Management

## Decision 1: Realtime Active Queue & Recent Orders + Paginated History

**Decision**: Use Firestore `onSnapshot` (`orderBy('createdAt', 'desc')`, `limit(50)`) for the live admin queue (`new`, `confirmed`, `preparing`, `ready`) and recent orders, plus cursor-based `startAfter` pagination (`loadMoreOrders`) and client/query filters for `orderCode`, `tableId`, `status`, and date range.

**Rationale**: Delivers sub-second updates when customers place orders (`SC-001`) without polling, while keeping initial payload bounded and supporting historical browsing (`FR-008`).

## Decision 2: Atomic Lifecycle Transition with Optimistic Conflict Check

**Decision**: Execute `transitionOrderStatus` inside a Firestore `runTransaction` that:
1. Verifies an active signed-in admin (`auth.currentUser`).
2. Reads `orders/{orderId}` inside the transaction and checks `currentData.status === request.expectedFromStatus`; if mismatched, throws `ADMIN_ORDER_CONFLICT` with the current status so the UI refreshes and warns the admin (`FR-007`).
3. Validates `(fromStatus, toStatus)` against `ALLOWED_ORDER_TRANSITIONS` (`FR-003`, `FR-004`) and requires a trimmed non-empty Vietnamese `reason` (`1–300` chars) when `toStatus === 'rejected'` (`FR-005`).
4. Atomically updates `orders/{orderId}` (status, `updatedAt`, and milestone timestamp `confirmedAt`/`preparingAt`/`readyAt`/`completedAt`/`rejectedAt` + `rejectionReason`), creates `orders/{orderId}/statusEvents/{eventId}`, and creates `auditEvents/{eventId}` (`FR-006`).

**Rationale**: Prevents race conditions when two admin tabs act on the same order and guarantees every status change has a matching status event and audit log.

## Decision 3: Enforcing Strict Transitions in `firestore.rules`

**Decision**: Replace `allow update: if false` on `orders/{orderId}` with `allow update: if isActiveAdmin() && isValidAdminOrderTransition()` validating:
- `(resource.data.status == 'new' && request.resource.data.status in ['confirmed', 'rejected'])`
- `(resource.data.status == 'confirmed' && request.resource.data.status == 'preparing')`
- `(resource.data.status == 'preparing' && request.resource.data.status == 'ready')`
- `(resource.data.status == 'ready' && request.resource.data.status == 'completed')`
- When transitioning to `'rejected'`, `request.resource.data.rejectionReason is string && request.resource.data.rejectionReason.size() >= 1 && request.resource.data.rejectionReason.size() <= 300`.
- Immutable fields (`orderCode`, `tableId`, `customerUid`, `items`, `totalAmountVnd`, `idempotencyKey`) cannot be modified.

**Rationale**: Enforces `FR-004`, `FR-005`, and `FR-009` at the database security boundary so customer identities or modified clients cannot bypass transition rules.
