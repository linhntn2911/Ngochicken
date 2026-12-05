# Feature Brief 07: Admin Order Management

## Goal

Give admin a realtime view of restaurant orders and control over the full order lifecycle from acceptance/rejection through preparation and completion.

## Actors

Admin.

## In Scope

- Realtime recent-order list, active-processing queue and detail.
- Search by order code and filters for table, status and date range.
- Pagination for historical data.
- `new → confirmed`, `new → rejected`, `confirmed → preparing`, `preparing → ready` and `ready → completed` transitions.
- Mandatory Vietnamese rejection reason.
- Atomic status history and audit record.
- Conflict feedback when another staff member changed an order first.

## Acceptance Outcomes

- A new customer order becomes visible promptly with correct details.
- Admin can confirm or reject new orders, and advance confirmed orders through preparing, ready and completed.
- Rejection without a reason is blocked.
- Backward, skipped, terminal or stale transitions are rejected.
- Customer identities cannot perform admin transitions.

## Dependencies

Features 02 and 06.

## Out of Scope

Per-item cooking status, printer integration, inventory deduction, refunds, payment settlement and order deletion.
