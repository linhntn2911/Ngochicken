# Feature Brief 06: Order Placement

## Goal

Convert a valid customer cart into exactly one trusted, correctly priced new order.

## Actors

Customer, trusted ordering service.

## In Scope

- Final validation of table, session, item availability, quantity and notes.
- Trusted current-price calculation and immutable item snapshots.
- Idempotency key preventing duplicates after retry or double click.
- Atomic creation of order and initial status event.
- Order confirmation containing code, table, items, total and `new` status.
- Clear handling of changed prices, unavailable items and connection uncertainty.

## Acceptance Outcomes

- Browser-supplied prices and totals are ignored.
- Retrying the same request returns one existing order.
- Invalid/inactive table and unavailable items block creation.
- A successful order has correct snapshots, total, owner, table and initial event.
- Another anonymous identity cannot read the new order.

## Dependencies

Feature 05.

## Out of Scope

Admin confirmation/processing, payment collection and customer order history UI.
