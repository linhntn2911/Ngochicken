# Application Contracts: Website QR Ordering at Table

## Contract Principles

- All user-facing messages are Vietnamese.
- Customer commands run under an anonymous authenticated identity; staff commands require an active
  role profile.
- Command clients send identifiers and intent, never trusted prices, totals, timestamps or roles.
- Every command returns a stable error code plus a Vietnamese display message for expected failures.
- Realtime subscriptions are read models; price-sensitive and lifecycle-sensitive writes use trusted
  commands.

## Browser Route Contracts

### Public/customer routes

| Route | Purpose | Required context | Invalid-context behavior |
|-------|---------|------------------|--------------------------|
| `/t/:qrToken` | Open menu for a table | active table token | show invalid/inactive table page; disable ordering |
| `/t/:qrToken/menu` | Browse/search menu | active customer session | redirect to table entry if session missing |
| `/t/:qrToken/cart` | Review cart | active session and non-empty cart | show empty cart guidance |
| `/t/:qrToken/order/:orderId` | Track one order | matching anonymous owner | show access denied/not found without leaking data |
| `/t/:qrToken/orders` | Current-session history | matching session | show only session-owned orders |
| `/t/:qrToken/review/:orderId` | Review completed order | owner, completed, not reviewed | explain why review is unavailable |

### Staff routes

| Route | Allowed role | Purpose |
|-------|--------------|---------|
| `/staff/login` | unauthenticated staff | staff sign-in |
| `/admin` | admin | dashboard overview |
| `/admin/categories` | admin | category management |
| `/admin/menu` | admin | menu item management |
| `/admin/tables` | admin | table and QR management |
| `/admin/orders` | admin | order search/filter, confirmation and lifecycle processing |
| `/admin/notifications` | admin | in-site announcements |
| `/admin/reports` | admin | sales and item reports |

A route guard checks authentication and active role before rendering. Data rules and backend commands
repeat authorization; routes alone are not a security boundary.

## Callable Command: `createOrder`

**Actor**: Anonymous customer identity

**Request**:

```json
{
  "tableToken": "opaque-table-token",
  "sessionId": "customer-session-id",
  "idempotencyKey": "client-generated-unique-key",
  "items": [
    {
      "menuItemId": "item-id",
      "quantity": 2,
      "note": "Không cay"
    }
  ]
}
```

**Server responsibilities**:

1. Verify identity owns the active session.
2. Resolve an active table from the token.
3. Validate 1-30 distinct items and quantities 1-20.
4. Read active categories/menu items and current prices.
5. Normalize notes and reject unavailable items.
6. Calculate line totals and final total.
7. In one transaction, claim the idempotency key, create the order and append the initial status event.
8. Return the existing order if the same identity retries the same key.

**Success response**:

```json
{
  "orderId": "order-id",
  "orderCode": "NC-20261201-0001",
  "status": "new",
  "tableName": "Bàn 01",
  "itemCount": 3,
  "totalAmount": 155000,
  "createdAt": "server timestamp"
}
```

**Expected errors**:

| Code | Meaning | Customer message intent |
|------|---------|-------------------------|
| `UNAUTHENTICATED` | anonymous session missing/expired | reload table session |
| `TABLE_INVALID` | token missing or inactive | ask staff for a valid QR |
| `SESSION_MISMATCH` | session does not belong to actor/table | reopen table QR |
| `CART_INVALID` | empty/invalid quantity/note | correct cart |
| `ITEM_UNAVAILABLE` | item/category disabled or missing | refresh affected items |
| `ORDER_CONFLICT` | transaction cannot complete safely | retry without duplication |

## Callable Command: `transitionOrder`

**Actor**: Active admin user

**Request**:

```json
{
  "orderId": "order-id",
  "expectedStatus": "confirmed",
  "targetStatus": "preparing",
  "reason": null
}
```

**Authorization and transition contract**:

| Role | Allowed transitions |
|------|---------------------|
| admin | `new→confirmed`, `new→rejected`, `confirmed→preparing`, `preparing→ready`, `ready→completed` |

The command compares `expectedStatus` with current status. A mismatch returns `STATUS_CONFLICT` and
the UI reloads the current order. Rejection requires a non-empty reason. Successful execution updates
the order and appends one status event atomically.

**Success response**:

```json
{
  "orderId": "order-id",
  "previousStatus": "confirmed",
  "status": "preparing",
  "updatedAt": "server timestamp"
}
```

## Callable Command: `submitReview`

**Actor**: Anonymous order owner

**Request**:

```json
{
  "orderId": "order-id",
  "rating": 5,
  "comment": "Món ngon, phục vụ nhanh."
}
```

**Contract**:

- Order must exist, be completed and belong to actor.
- Rating is integer 1-5; comment is optional and at most 500 characters.
- Review document id equals order id, enforcing one review per order.
- Duplicate submission returns `ALREADY_REVIEWED` without overwriting the original.

## Administrative Write Contracts

Category, menu and table forms call repository methods that validate input and invoke trusted administrative commands. All operations require active admin role and append an audit event in the same protected workflow.

### Category input

```text
name: 1-80 characters
slug: normalized unique value
sortOrder: non-negative integer
isActive: boolean
```

### Menu item input

```text
categoryId: existing category
name: 1-120 characters
description: optional, max 1,000 characters
price: positive integer VND
image: optional supported image, within configured size limit
isAvailable: boolean
isVisible: boolean
sortOrder: non-negative integer
```

### Table input

```text
code: unique uppercase identifier, 1-20 characters
displayName: 1-50 characters
isActive: boolean
sortOrder: non-negative integer
```

The table repository creates/rotates the opaque QR token. The QR content is the public table URL; it
contains no customer or staff credential.

## Realtime Read Contracts

### Customer menu

- Active categories ordered by `sortOrder`.
- Visible and available items whose parent category is active, ordered by category and `sortOrder`.
- Customer may read only fields required to display the menu.

### Customer order tracking

- Query is restricted to authenticated anonymous `customerUid` and current session.
- Order detail subscription returns one owned order and its status history.
- A different anonymous identity receives no order data.

### Admin order list

- Default order: newest first.
- Filters: status, table and inclusive date range.
- Search by exact order code or normalized table label.
- Pagination is required; the UI does not subscribe to unbounded history.

### Admin active order queue

- Subscribe to `new`, `confirmed`, `preparing` and `ready` orders.
- Sort oldest first within operational priority for active preparation.
- New orders and status conflicts produce visible, non-blocking Vietnamese feedback.

### Reports

- Only completed orders in the selected period contribute to revenue.
- Metrics: completed order count, revenue, average order value and quantity by menu item snapshot.
- Empty periods return zero values and an empty ranking, not an error.

## Error Contract

Every repository/command error maps to:

```ts
{
  code: string;
  message: string;        // Vietnamese, safe for users
  retryable: boolean;
  fieldErrors?: Record<string, string>;
}
```

Raw provider errors, stack traces, emails, tokens and internal document paths are never displayed to
customers. Development logging may keep a correlation id; production UI shows that id only when it
helps support diagnose a failure.


