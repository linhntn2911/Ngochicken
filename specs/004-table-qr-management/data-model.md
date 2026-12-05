# Data Model: Table and QR Management

## Entity: DiningTable (`tables/{tableId}`)

**Collection**: `tables/{tableId}` in Cloud Firestore.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| id | string | yes | Firestore document id |
| code | string | yes | trimmed, 1–20 characters |
| codeNormalized | string | yes | `code.trim().toUpperCase()`, unique across `tables` |
| name | string | yes | trimmed, 1–40 characters |
| row | integer | yes | grid row `1–20` |
| column | integer | yes | grid column `1–4` |
| sortOrder | integer | yes | display order `>= 1` |
| qrToken | string | yes | opaque random token, `>= 16` chars, no credentials/PII |
| isActive | boolean | yes | `true` required for customer ordering |
| createdAt | timestamp | yes | server timestamp |
| updatedAt | timestamp | yes | server timestamp |

## Entity: AuditEvent (`auditEvents/{eventId}`)

**Collection**: `auditEvents/{eventId}` in Cloud Firestore (append-only).

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| actorUid | string | yes | must equal authenticated admin `uid` |
| actorRole | enum | yes | `'admin'` |
| action | enum | yes | `'table.create' \| 'table.update' \| 'table.toggle' \| 'table.rotate_qr'` |
| entityType | enum | yes | `'table'` |
| entityId | string | yes | target `tableId` |
| summary | map | yes | non-sensitive before/after fields (e.g. `code`, `name`, `isActive`) |
| createdAt | timestamp | yes | server timestamp |

## Model: TableFormInput

Validated with Zod before Firestore writes (`code`, `name`, `row`, `column`, `sortOrder`).

## Model: PublicTableResolution

Discriminated union returned by `usePublicTableEntry`:
- `{ status: 'idle' }` — no `?token=` or `?table=` parameter (shows QR scan instructions)
- `{ status: 'loading' }` — querying Firestore
- `{ status: 'valid'; table: DiningTable }` — table exists and `isActive === true`
- `{ status: 'inactive'; tableName: string }` — table exists and `isActive === false`
- `{ status: 'invalid' }` — token not found / revoked
- `{ status: 'error'; error: FoundationError }` — network/service failure (retryable)
