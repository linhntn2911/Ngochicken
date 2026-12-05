# Customer Menu & Cart Contracts

## Cart Domain Operations (`cart-entities.ts`)

- `addCartItem(items, menuItem, options?: { sizeLabel?: 'M' | 'L'; quantity?: number; note?: string }): CartItem[]`
- `updateCartItemQuantity(items, lineKey, quantity): CartItem[]` (clamped `1–20`; `<= 0` removes item)
- `updateCartItemNote(items, lineKey, note): CartItem[]` (trimmed, max `300` chars)
- `removeCartItem(items, lineKey): CartItem[]`
- `reconcileCartWithCatalog(items, liveItems): CartItem[]`
- `computeCartSummary(items): CartState`

## Mobile-First UI Contract (`design.md`)

- Widths: usable from `360px` without horizontal overflow; bottom padding leaves room for sticky cart bar.
- Touch targets: all primary buttons (`+ Thêm`, `-`, `+`, category chips, `Xem giỏ hàng`) `>= 44px`.
- Empty/unavailable states:
  - Unavailable items show `Tạm hết` badge and cannot be added.
  - Empty cart disables continue/order button.
  - Unavailable item inside cart shows warning banner and blocks continuing until removed.
