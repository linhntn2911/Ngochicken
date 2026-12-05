# Feature Brief 04: Menu Catalog Management

## Goal

Let admin maintain accurate customer-facing categories, menu items, prices, images and availability.

## Actors

Admin, customer reading the published menu.

## In Scope

- Category create, edit, ordering, activate/deactivate and guarded deletion.
- Menu item create, edit, ordering, visibility and availability.
- Positive integer VND price, description and category assignment.
- Optimized image upload/replacement with placeholder fallback.
- Public read model containing only active/visible catalog data.
- Audit records for catalog changes.

## Acceptance Outcomes

- A valid active item appears in the correct category and order.
- An unavailable or hidden item cannot be ordered.
- Invalid price, unsupported image and missing category are rejected.
- A category containing active items cannot be deleted accidentally.
- Approximately 50 optimized images remain usable on mobile menu pages.

## Dependencies

Features 01 and 02.

## Out of Scope

Inventory quantities, recipes, modifiers/toppings, promotions, coupons and multi-branch menus.
