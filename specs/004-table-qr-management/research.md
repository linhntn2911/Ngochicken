# Research: Table and QR Management

## Decision 1: Opaque `qrToken` in QR URL (`/?token=<qrToken>`)

**Decision**: Each `DiningTable` has an opaque, non-sequential `qrToken` (generated via
`crypto.randomUUID().replace(/-/g, '')` or 24+ random characters). QR codes encode
`${origin}/?token=${qrToken}`.

**Rationale**: Sequential IDs (`?table=ban-01`) cannot be revoked if a printed QR is misused or
lost. Using an opaque `qrToken` allows `rotateQrToken` to immediately invalidate old bookmarks or
printed codes without changing the table's ID or historical orders.

**Alternatives considered**:
- Table ID in URL (`?table=ban-01`): cannot be rotated without breaking table references.

## Decision 2: Atomic `writeBatch` for `tables` + `auditEvents`

**Decision**: Every admin table mutation (`createTable`, `updateTable`, `toggleTableActive`,
`rotateQrToken`) uses a Firestore `writeBatch` that writes the `tables/{tableId}` document and
appends one `auditEvents/{eventId}` document in the same atomic commit.

**Rationale**: Guarantees every administrative change has a matching audit record (`FR-012`,
`SC-005`) without needing Cloud Functions for admin-only table CRUD.

## Decision 3: Uniqueness check for `codeNormalized`

**Decision**: Normalize table codes with `code.trim().toUpperCase()`. Before creating or updating a
table, query `tables` where `codeNormalized == normalized` and reject with a field-level
Vietnamese error (`TABLE_DUPLICATE_CODE`) if another document owns that code.

**Rationale**: Prevents duplicate codes regardless of casing or whitespace (`ban-01` vs `BAN-01`).

## Decision 4: Public QR lookup & Firestore Security Rules

**Decision**: Allow `get` and `list` on `tables/{tableId}` for public/anonymous clients **only** when
querying/reading active or specific table lookup needed to distinguish "table paused" vs "invalid
token" (`resource.data` contains no staff credentials or customer data — only `code`, `name`,
`isActive`, `qrToken`). Deny all `create`, `update`, `delete` on `tables` unless `isActiveAdmin()`.
Allow `create` on `auditEvents` only for `isActiveAdmin()` with `actorUid == request.auth.uid`, and
deny `update`/`delete` on `auditEvents` for all clients (append-only).

**Rationale**: Lets customers validate a scanned QR directly against Firestore without requiring
login (`FR-008`, `FR-009`), while keeping `tables` and `auditEvents` strictly protected against
tampering (`FR-011`, `SC-004`).
