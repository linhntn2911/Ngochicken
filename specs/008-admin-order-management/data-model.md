# Data Model: Admin Order Management

## Entity: Order (`orders/{orderId}`) — Extended Lifecycle Fields

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| status | enum | yes | `'new' \| 'confirmed' \| 'preparing' \| 'ready' \| 'completed' \| 'rejected'` |
| rejectionReason | string \| null | no | required trimmed `1–300` chars when `status == 'rejected'` |
| confirmedAt | timestamp | no | server timestamp set on `new → confirmed` |
| preparingAt | timestamp | no | server timestamp set on `confirmed → preparing` |
| readyAt | timestamp | no | server timestamp set on `preparing → ready` |
| completedAt | timestamp | no | server timestamp set on `ready → completed` |
| rejectedAt | timestamp | no | server timestamp set on `new → rejected` |
| updatedAt | timestamp | yes | server timestamp on every transition |

*(Immutable fields `id`, `orderCode`, `tableId`, `tableName`, `customerUid`, `items`, `itemCount`, `totalAmountVnd`, `idempotencyKey`, `createdAt` remain governed by `007-order-placement`.)*

## Entity: OrderStatusEvent (`orders/{orderId}/statusEvents/{eventId}`)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| fromStatus | enum \| null | yes | `'new' \| 'confirmed' \| 'preparing' \| 'ready' \| null` |
| toStatus | enum | yes | `'new' \| 'confirmed' \| 'preparing' \| 'ready' \| 'completed' \| 'rejected'` |
| actorUid | string | yes | matches `request.auth.uid` |
| actorRole | enum | yes | `'customer' \| 'admin'` (`'admin'` for admin transitions) |
| reason | string \| null | no | trimmed `1–300` chars when `toStatus == 'rejected'` |
| createdAt | timestamp | yes | server timestamp |

## Entity: AuditEvent (`auditEvents/{eventId}`)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| actorUid | string | yes | active admin `request.auth.uid` |
| actorRole | enum | yes | `'admin'` |
| action | string | yes | `'order.transition'` |
| entityType | enum | yes | `'order'` |
| entityId | string | yes | target `Order.id` |
| details | map | yes | `{ orderCode, fromStatus, toStatus, reason? }` |
| createdAt | timestamp | yes | server timestamp |
