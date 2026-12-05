# Feature Brief 09: Customer Order Tracking

## Goal

Show customers the live progress and current-session history of only their own orders.

## Actors

Customer.

## In Scope

- Owned order detail with code, table, items, total and timeline.
- Realtime status changes and rejection reason.
- Current anonymous-session order history.
- Reconnect/loading/error/terminal states.
- Ownership checks independent of table token.

## Acceptance Outcomes

- Customer sees status changes within the project target delay.
- Refresh/reconnect restores owned tracking when the session is valid.
- A different guest at the same table cannot read the order.
- Rejected and completed states clearly end the active timeline.
- Tracking actions never create another order.

## Dependencies

Features 06, 07 and 08.

## Out of Scope

Cross-device account history, push/SMS alerts, chat and delivery tracking.
