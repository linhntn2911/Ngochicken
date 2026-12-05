# Feature Brief 05: Customer Menu and Cart

## Goal

Allow a guest who opened a valid table QR to browse the menu and prepare an order without logging in.

## Actors

Customer.

## In Scope

- Anonymous table session tied to the scanned table.
- Category navigation, menu search and item details.
- Add/remove items, quantity changes and optional per-item notes.
- Cart total preview based on current displayed prices.
- Local cart recovery scoped to customer session and table.
- Responsive Vietnamese customer flow and unavailable-item feedback.

## Acceptance Outcomes

- Customer reaches the correct table menu without account creation.
- Search/category filters return expected visible items.
- Quantity, note and displayed total update correctly.
- Empty cart cannot continue to submission.
- Carts from different anonymous sessions or tables do not overwrite each other.

## Dependencies

Features 03 and 04.

## Out of Scope

Creating the final order, online payment, delivery address and customer profile.
