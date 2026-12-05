# Research: Menu Catalog Management

## Decision 1: Positive integer VND price + optional `M` / `L` drink variants

**Decision**: Store `priceVnd` (positive integer VND) on every `MenuItem`, plus an optional
`variants?: Array<{ label: 'M' | 'L'; priceVnd: number }>` for drinks that have M/L sizes. When
`variants` is present and non-empty, `priceVnd` equals the base (`M`) price so sorting and
single-price display stay simple.

**Rationale**: Matches Ngô Chicken's real menu (food and canned soda have 1 price; Tea, Yogurt,
Fresh Milk, Latte, Juice/Smoothie have `M` and `L` prices) without introducing a complex generic
modifier/topping engine.

## Decision 2: Client-side image optimization & Storage rules

**Decision**: Validate image MIME type (`image/jpeg`, `image/png`, `image/webp`) and max input size
(5 MB) on the client, resize/compress via HTML Canvas to max `800×800` WebP/JPEG, and upload to
Firebase Storage under `menu-items/{itemId}/{timestamp}.webp` (enforced in `storage.rules` as
`isActiveAdmin()`, `image/*`, `< 2MB`). When no image is uploaded or image loading fails, display
`/images/menu-placeholder.svg`.

**Rationale**: Keeps ~50 menu images fast on mobile 3G/4G connections and avoids external URL rot.

## Decision 3: Guarded category deletion

**Decision**: Before deleting a category, query `menuItems` where `categoryId == categoryId`
(`limit(1)`). If any item exists (even hidden or out-of-stock), reject deletion with
`MENU_CATEGORY_HAS_ITEMS` and a clear Vietnamese explanation.

**Rationale**: Prevents orphaned menu items (`FR-002`).

## Decision 4: Public read isolation in `firestore.rules`

**Decision**: In `firestore.rules`, allow public `read` on `categories/{id}` only when
`isActiveAdmin() || resource.data.isActive == true`, and on `menuItems/{id}` only when
`isActiveAdmin() || resource.data.isVisible == true`. Writes to `categories` and `menuItems`
require `isActiveAdmin()`, and every mutation writes an `auditEvents` record in a `writeBatch`.

**Rationale**: Ensures hidden/draft items and inactive categories cannot be queried by customers
(`FR-009`, `SC-004`).
