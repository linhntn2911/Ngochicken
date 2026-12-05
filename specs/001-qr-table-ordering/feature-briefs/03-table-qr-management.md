# Feature Brief 03: Table and QR Management

## Goal

Let admin manage restaurant tables and produce a unique customer QR entry for each active table.

## Actors

Admin, customer scanning a QR.

## In Scope

- Create, edit, order, activate and deactivate tables.
- Unique table code, display name and opaque QR token.
- QR preview and download/print action.
- Public table-entry validation and inactive/invalid table messages.
- Audit record for table changes.

## Acceptance Outcomes

- Every saved table has a unique QR that opens the correct table context.
- Duplicate codes are rejected with a field-level message.
- Disabled or invalid QR links cannot start an order.
- QR contains no staff credential or customer information.
- Only admin can mutate tables or rotate QR tokens.

## Dependencies

Features 01 and 02.

## Out of Scope

Reservations, table maps, table merging, waiter assignment and physical QR printing service.
