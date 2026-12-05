# Data Model: Order Placement

## Entity: Order (`orders/{orderId}`)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| id | string | yes | Firestore document id |
| orderCode | string | yes | human-readable code `NC-YYYYMMDD-XXXX` |
| tableId | string | yes | active `DiningTable.id` |
| tableName | string | yes | snapshot of `DiningTable.name` |
| customerUid | string | yes | matches creator `request.auth.uid` |
| status | enum | yes | initial value `'new'` |
| items | `OrderItem[]` | yes | 1–30 immutable item snapshots |
| itemCount | integer | yes | sum of item quantities |
| totalAmountVnd | integer | yes | authoritative sum of `lineTotalVnd`, `> 0` |
| idempotencyKey | string | yes | non-empty unique key per customer attempt |
| createdAt | timestamp | yes | server timestamp |
| updatedAt | timestamp | yes | server timestamp |

## Entity: OrderItem (embedded snapshot in `Order.items`)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| menuItemId | string | yes | `MenuItem.id` |
| name | string | yes | snapshot of `MenuItem.name` |
| sizeLabel | enum/null | no | `'M' \| 'L'` |
| unitPriceVnd | integer | yes | authoritative positive integer VND at order time |
| quantity | integer | yes | integer `1–20` |
| note | string | no | trimmed, max `300` chars |
| lineTotalVnd | integer | yes | `unitPriceVnd * quantity` |

## Entity: OrderStatusEvent (`orders/{orderId}/statusEvents/{eventId}`)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| fromStatus | null | yes | `null` for order creation |
| toStatus | enum | yes | `'new'` |
| actorUid | string | yes | creator `customerUid` |
| actorRole | enum | yes | `'customer'` |
| createdAt | timestamp | yes | server timestamp |

## Entity: OrderIdempotencyRecord (`orderIdempotency/{customerUid}_{idempotencyKey}`)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| customerUid | string | yes | matches `request.auth.uid` |
| idempotencyKey | string | yes | client request key |
| orderId | string | yes | created `Order.id` |
| createdAt | timestamp | yes | server timestamp |
