# Data Model: Menu Catalog Management

## Entity: MenuCategory (`categories/{categoryId}`)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| id | string | yes | Firestore document id |
| name | string | yes | trimmed, 1–50 characters |
| sortOrder | integer | yes | `>= 1` |
| isActive | boolean | yes | `true` required for public menu visibility |
| createdAt | timestamp | yes | server timestamp |
| updatedAt | timestamp | yes | server timestamp |

## Entity: MenuItem (`menuItems/{itemId}`)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| id | string | yes | Firestore document id |
| categoryId | string | yes | must reference existing `categories/{categoryId}` |
| name | string | yes | trimmed, 1–80 characters |
| description | string | no | trimmed, max 240 characters |
| priceVnd | integer | yes | positive integer `>= 1000` (or `> 0`) |
| variants | array | no | optional `[{ label: 'M' \| 'L', priceVnd: positive integer }]` |
| imageUrl | string | no | Storage download URL or empty (falls back to `/images/menu-placeholder.svg`) |
| sortOrder | integer | yes | `>= 1` |
| isVisible | boolean | yes | `true` required to appear in public read model |
| isAvailable | boolean | yes | `true` required to be orderable (`còn món` vs `tạm hết`) |
| createdAt | timestamp | yes | server timestamp |
| updatedAt | timestamp | yes | server timestamp |

## Entity: AuditEvent (`auditEvents/{eventId}`)

Extends `auditEvents` with catalog actions:
- `action`: `'category.create' | 'category.update' | 'category.toggle' | 'category.delete' | 'menu_item.create' | 'menu_item.update' | 'menu_item.toggle_visibility' | 'menu_item.toggle_availability' | 'menu_item.delete'`
- `entityType`: `'category' | 'menu_item'`
- `entityId`: affected document id
- `actorUid`, `actorRole: 'admin'`, `summary`, `createdAt`
