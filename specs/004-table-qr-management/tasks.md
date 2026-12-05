# Tasks: Table and QR Management

**Input**: Design documents from `/specs/004-table-qr-management/`
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [table-contracts.md](contracts/table-contracts.md), [quickstart.md](quickstart.md)

**Tests**: Included as required by [spec.md](spec.md) (`SC-001`–`SC-005`) and [table-contracts.md](contracts/table-contracts.md).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`, `US4`)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Upgrade the 8-table initial seed with opaque `qrToken`s, extend emulator seeding, and add Vietnamese table/QR strings.

- [X] T001 Update `database/init/tables.init.json` to include `sortOrder` and opaque non-sequential `qrToken` values (`DiningTable.qrToken`, `DiningTable.sortOrder` per [data-model.md](data-model.md)) for all 8 initial tables
- [X] T002 [P] Extend `scripts/seed-emulator.mjs` to seed `tables` collection documents from `database/init/tables.init.json` into Firestore Emulator
- [X] T003 [P] Add Vietnamese table management, QR rotation, and public table validation/error strings (`TABLE_*` per [table-contracts.md](contracts/table-contracts.md)) to `src/core/i18n/vi.ts`
- [X] T004 [P] Create `firestore.indexes.json` (and reference in `firebase.json`) for `tables` queries (`codeNormalized`, `qrToken`, `sortOrder`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core table domain models, Zod validation, Firestore repository with atomic `auditEvents` batch writes, and `firestore.rules`.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 [P] Update `src/features/tables/domain/table-layout.ts` with `DiningTable` (`DiningTable.id`, `DiningTable.code`, `DiningTable.codeNormalized`, `DiningTable.name`, `DiningTable.row`, `DiningTable.column`, `DiningTable.sortOrder`, `DiningTable.qrToken`, `DiningTable.isActive`, `DiningTable.createdAt`, `DiningTable.updatedAt`), `TableFormInput`, and `PublicTableResolution` per [data-model.md](data-model.md), and define `TableRepository` in `src/features/tables/domain/table-repository.ts`
- [X] T006 [P] Implement `tableFormInputSchema`, `normalizeTableCode`, `generateOpaqueQrToken`, and `mapFirestoreDiningTable` in `src/features/tables/data/table-mapper.ts` (depends on T003, T005)
- [X] T007 Implement `FirestoreTableRepository` (`subscribeTables`, `createTable`, `updateTable`, `toggleTableActive`, `rotateQrToken`, `resolveTableByToken`) with duplicate-code checks and atomic `writeBatch` writing `AuditEvent` (`AuditEvent.actorUid`, `AuditEvent.actorRole`, `AuditEvent.action`, `AuditEvent.entityType`, `AuditEvent.entityId`, `AuditEvent.summary`, `AuditEvent.createdAt` per [data-model.md](data-model.md)) in `src/features/tables/data/firestore-table-repository.ts` (depends on T006)
- [X] T008 Update `firestore.rules` with `tables/{tableId}` (public read, `isActiveAdmin()` write) and `auditEvents/{eventId}` (`isActiveAdmin()` read & append-only create, deny update/delete) per [table-contracts.md](contracts/table-contracts.md)

**Checkpoint**: Table repository, validation, and Firestore security rules are ready; user stories can proceed.

---

## Phase 3: User Story 1 - Admin quản lý danh sách và sơ đồ bàn (Priority: P1) 🎯 MVP

**Goal**: Connect `AdminTableMapPage` to realtime Firestore `tables` data and let active admins create, edit, order, and activate/deactivate tables with duplicate-code protection.

**Independent Test**: Sign in as active admin, open `/admin/tables`, create a table, verify duplicate normalized code is rejected at the field level, edit table name/position, and toggle active/paused status.

### Tests for User Story 1

- [X] T009 [P] [US1] Write unit tests for `tableFormInputSchema`, `normalizeTableCode`, `generateOpaqueQrToken`, and `mapFirestoreDiningTable` in `tests/unit/table-mapper-and-validation.test.ts`

### Implementation for User Story 1

- [X] T010 [P] [US1] Implement `useAdminTables` hook in `src/features/tables/presentation/useAdminTables.ts` (depends on T007)
- [X] T011 [US1] Update `src/features/tables/presentation/pages/AdminTableMapPage.tsx` and `AdminTableMapPage.css` to subscribe to Firestore tables via `useAdminTables`, add create/edit table form with field-level duplicate-code errors, and persist active/paused toggles (depends on T010)

**Checkpoint**: Admin table CRUD and 2×4 floor plan persistence work end-to-end.

---

## Phase 4: User Story 2 - Admin xem, tải và in mã QR cho từng bàn (Priority: P1)

**Goal**: Generate opaque `/?token=<qrToken>` QR codes per table, preview/download/print QR cards, and rotate tokens to revoke old QR codes.

**Independent Test**: Select a table, inspect its `/?token=...` URL, download its PNG card, trigger **Cấp lại mã QR**, and confirm the `qrToken` changes and old URL is invalidated.

### Implementation for User Story 2

- [X] T012 [US2] Update `buildTableOrderUrl` in `src/features/tables/domain/table-layout.ts` to encode `/?token=<qrToken>` (without staff credentials or customer PII)
- [X] T013 [US2] Add **Cấp lại mã QR** action with confirmation feedback to `src/features/tables/presentation/pages/AdminTableMapPage.tsx` calling `rotateQrToken` (depends on T011, T012)

**Checkpoint**: QR preview, PNG card download, print sheet, and token rotation are complete.

---

## Phase 5: User Story 3 - Khách hàng mở đúng bàn khi quét mã QR (Priority: P1)

**Goal**: Validate `/?token=<qrToken>` on public customer routes against Firestore without login, showing the table name when active or clear Vietnamese errors when paused or invalid/revoked.

**Independent Test**: Open `/?token=<valid-active>` (shows table name), `/?token=<paused>` (shows inactive message), `/?token=<invalid>` (shows invalid/revoked message), and `/` (shows neutral QR scan prompt).

### Tests for User Story 3

- [X] T014 [P] [US3] Write component tests for `PublicFoundationPage` and `PublicLayout` covering `idle`, `loading`, `valid`, `inactive`, `invalid`, and `error` states in `tests/component/public-table-entry.test.tsx`

### Implementation for User Story 3

- [X] T015 [P] [US3] Implement `usePublicTableEntry` hook in `src/features/tables/presentation/usePublicTableEntry.ts` (depends on T007)
- [X] T016 [US3] Wire `usePublicTableEntry` into `src/app/routes/PublicLayout.tsx` and `src/features/foundation/presentation/pages/PublicFoundationPage.tsx` with Vietnamese valid/inactive/invalid/retryable-error states (depends on T015)

**Checkpoint**: Public QR table validation works without login and blocks paused/invalid tables.

---

## Phase 6: User Story 4 - Kiểm soát quyền và ghi nhận lịch sử thay đổi bàn (Priority: P2)

**Goal**: Verify via emulator-backed rules tests that only active admins can mutate `tables` or create append-only `auditEvents`, while unauthenticated/anonymous clients are denied.

**Independent Test**: Run `npm run test:rules` against Firestore Emulator and verify all table/audit rule assertions pass.

### Tests for User Story 4

- [X] T017 [P] [US4] Write Firestore Security Rules tests for `tables/{tableId}` and `auditEvents/{eventId}` (public read tables; admin-only table writes; admin-only append-only auditEvents; anonymous/guest/disabled denied) in `tests/rules/tables.rules.test.ts`

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Update component/E2E tests for Firestore-backed `AdminTableMapPage` and run full verification.

- [X] T018 [P] Update `tests/component/admin-table-map.test.tsx` to test `AdminTableMapPage` with a mocked `TableRepository` (create, duplicate error, toggle, rotate QR)
- [X] T019 [P] Add Playwright E2E smoke test in `tests/e2e/table-qr-entry.spec.ts` covering public QR entry without `?token=` and invalid `?token=` message
- [ ] T020 Run `npm run verify` (`typecheck`, `lint`, `test`, `build`) and `firebase emulators:exec --only auth,firestore "npm run test:rules"` per [quickstart.md](quickstart.md)

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** → **Phase 3 (US1)** → **Phase 4 (US2)** & **Phase 5 (US3)** (can run in parallel after Phase 2/3) → **Phase 6 (US4)** → **Phase 7 (Polish)**.
