# Research: Customer Order Tracking

## Decision 1: Owner-Scoped Realtime Query (`customerUid == uid`)

**Decision**: Subscribe to `orders` filtered by `where('customerUid', '==', customerUid)` and `orderBy('createdAt', 'desc')` via `onSnapshot` (using the composite index already defined in `firestore.indexes.json`), plus `subscribeOrderStatusEvents(orderId)` for the selected order.

**Rationale**: Reuses the exact `customerUid` ownership rule in `firestore.rules` (`resource.data.customerUid == request.auth.uid`), automatically restores all current-session orders after page reload (`SC-002`), and guarantees a different guest at the same table cannot read another guest's orders (`SC-003`).

## Decision 2: Integrated Tracking Drawer/View on `CustomerMenuPage` + Confirmation Link

**Decision**: Add a **Đơn của tôi** entry button in `CustomerMenuPage` (and on `OrderConfirmationView` via **Theo dõi đơn hàng**) that opens `CustomerOrderTrackingView` showing the current session's order list, live status badge, Vietnamese rejection reason (if `rejected`), item summary, and status timeline.

**Rationale**: Keeps the customer on the table QR entry URL (`/?token=...`) without requiring login or extra route friction, while supporting reload/reconnect seamlessly.
