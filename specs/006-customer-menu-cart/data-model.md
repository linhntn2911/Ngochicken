# Data Model: Customer Menu and Cart

## Entity: CustomerTableSession

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| sessionId | string | yes | non-empty anonymous session identifier |
| tableId | string | yes | validated active `DiningTable.id` |
| tableName | string | yes | display name from `DiningTable.name` |

## Entity: CartItem

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| lineKey | string | yes | `menuItemId` or `${menuItemId}::${sizeLabel}` |
| menuItemId | string | yes | references `MenuItem.id` |
| name | string | yes | display name |
| sizeLabel | enum/null | no | `'M' \| 'L'` for drinks with variants |
| unitPriceVnd | integer | yes | positive integer VND matching selected size/item |
| quantity | integer | yes | clamped `1–20` (`0` removes line) |
| note | string | no | trimmed, max `300` characters |
| isAvailable | boolean | yes | reconciled against live catalog |

## Entity: CartState

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| items | `CartItem[]` | yes | ordered list of selected cart lines |
| totalQuantity | integer | yes | sum of `item.quantity` |
| subtotalVnd | integer | yes | sum of `item.unitPriceVnd * item.quantity` |
| hasUnavailableItems | boolean | yes | true if any line has `isAvailable === false` |
