# Tasks: Menu Catalog Management

**Input**: Design documents from `/specs/005-menu-catalog-management/`
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [menu-contracts.md](contracts/menu-contracts.md), [quickstart.md](quickstart.md)

**Tests**: Included as required by [spec.md](spec.md) (`SC-001`–`SC-006`) and [menu-contracts.md](contracts/menu-contracts.md).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`, `US4`)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create Ngô Chicken's real 11-category menu seed data, placeholder SVG image, emulator seeding, and Vietnamese catalog strings.

- [X] T001 Create `database/init/menu.init.json` containing Ngô Chicken's 11 categories and ~57 menu items (including `M` / `L` drink variants per [data-model.md](data-model.md))
- [X] T002 [P] Extend `scripts/seed-emulator.mjs` to seed `categories` and `menuItems` collections from `database/init/menu.init.json`
- [X] T003 [P] Create lightweight Ngô Chicken fallback SVG image in `public/images/menu-placeholder.svg`
- [X] T004 [P] Add Vietnamese category, menu item, M/L variant, image upload, and `MENU_*` error strings to `src/core/i18n/vi.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core menu domain models, Zod validation, image optimizer, Firestore repository with atomic `auditEvents` batch writes, and security rules.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 [P] Define `MenuCategory` (`MenuCategory.id`, `MenuCategory.name`, `MenuCategory.sortOrder`, `MenuCategory.isActive`, `MenuCategory.createdAt`, `MenuCategory.updatedAt`), `MenuItem` (`MenuItem.id`, `MenuItem.categoryId`, `MenuItem.name`, `MenuItem.description`, `MenuItem.priceVnd`, `MenuItem.variants`, `MenuItem.imageUrl`, `MenuItem.sortOrder`, `MenuItem.isVisible`, `MenuItem.isAvailable`, `MenuItem.createdAt`, `MenuItem.updatedAt`) per [data-model.md](data-model.md) in `src/features/menu/domain/menu-entities.ts` and `MenuRepository` in `src/features/menu/domain/menu-repository.ts`
- [X] T006 [P] Implement `categoryFormInputSchema`, `menuItemFormInputSchema`, positive integer VND + `M`/`L` variant validation, and Firestore mappers in `src/features/menu/data/menu-mapper.ts` (depends on T004, T005)
- [X] T007 [P] Implement client-side image MIME/size validation and Canvas WebP/JPEG compression (`max 800×800`, `<= 2MB`) in `src/features/menu/data/image-optimizer.ts` (depends on T004)
- [X] T008 Implement `FirestoreMenuRepository` (admin & public catalog subscriptions, guarded category deletion checking `menuItems`, item CRUD, Storage image upload, and atomic `writeBatch` writing `AuditEvent` per [data-model.md](data-model.md)) in `src/features/menu/data/firestore-menu-repository.ts` (depends on T006, T007)
- [X] T009 [P] Update `firestore.rules` (public read only for active categories and visible menu items; `isActiveAdmin()` writes), `storage.rules` (`menu-items/{itemId}/{fileName}` `isActiveAdmin()` image `< 2MB`), and `firestore.indexes.json` per [menu-contracts.md](contracts/menu-contracts.md)

**Checkpoint**: Menu domain, validation, image optimizer, Firestore/Storage repository, and rules are ready.

---

## Phase 3: User Story 1 - Admin quản lý danh mục thực đơn (Priority: P1) 🎯 MVP

**Goal**: Let active admins create, edit, reorder, activate/deactivate, and safely delete categories at `/admin/menu`.

**Independent Test**: Open `/admin/menu`, create a category, reorder/toggle it, attempt to delete a category that still has items (blocked with Vietnamese error), and delete an empty category.

### Tests for User Story 1

- [X] T010 [P] [US1] Write unit tests for `categoryFormInputSchema`, `menuItemFormInputSchema` (positive VND & M/L variants), and mappers in `tests/unit/menu-mapper-and-validation.test.ts`

### Implementation for User Story 1

- [X] T011 [P] [US1] Implement `useAdminMenu` hook in `src/features/menu/presentation/useAdminMenu.ts` (depends on T008)
- [X] T012 [US1] Create `AdminMenuPage` category management panel (list, create/edit form, toggle active, guarded delete with inline error) in `src/features/menu/presentation/pages/AdminMenuPage.tsx` and `AdminMenuPage.css`, and wire `/admin/menu` in `src/app/router.tsx` (depends on T011)

**Checkpoint**: Admin category CRUD and guarded deletion work at `/admin/menu`.

---

## Phase 4: User Story 2 - Admin quản lý món ăn, giá và trạng thái phục vụ (Priority: P1)

**Goal**: Let admins create/edit menu items with VND prices (plus optional `M` / `L` drink prices), reorder items, and toggle `isVisible` and `isAvailable` independently.

**Independent Test**: Create a food item and an M/L drink item, reject price `<= 0`, toggle **Tạm hết** (`isAvailable`) and **Ẩn** (`isVisible`).

### Implementation for User Story 2

- [X] T013 [US2] Add menu item list (grouped/filtered by category), create/edit form (with optional M/L size pricing inputs), visibility toggle, availability toggle, and delete action to `src/features/menu/presentation/pages/AdminMenuPage.tsx` and `AdminMenuPage.css` (depends on T012)

**Checkpoint**: Full category & menu item management works at `/admin/menu`.

---

## Phase 5: User Story 3 - Quản lý hình ảnh món ăn gọn nhẹ (Priority: P2)

**Goal**: Allow admins to upload/replace optimized item images in `AdminMenuPage` and fall back to `/images/menu-placeholder.svg` when missing or broken.

**Independent Test**: Upload an invalid file (rejected), upload a valid image (compressed & previewed), and verify items without `imageUrl` display `menu-placeholder.svg`.

### Implementation for User Story 3

- [X] T014 [US3] Wire image file input, `uploadItemImage` progress/error handling, and `onError` placeholder fallback (`/images/menu-placeholder.svg`) into `src/features/menu/presentation/pages/AdminMenuPage.tsx` (depends on T007, T013)

**Checkpoint**: Optimized image upload and safe fallback work cleanly.

---

## Phase 6: User Story 4 - Bảo vệ quyền chỉnh sửa, dữ liệu công khai và nhật ký (Priority: P2)

**Goal**: Expose `usePublicMenu` read hook for active/visible catalog items and verify Firestore Security Rules isolation via emulator-backed tests.

**Independent Test**: Run `npm run test:rules` to verify unauthenticated/anonymous clients can read only active categories & visible items and cannot mutate catalog or audit documents.

### Tests for User Story 4

- [X] T015 [P] [US4] Write Firestore Security Rules tests for `categories`, `menuItems`, and catalog `auditEvents` in `tests/rules/menu.rules.test.ts`

### Implementation for User Story 4

- [X] T016 [P] [US4] Implement `usePublicMenu` hook subscribing only to active categories & visible items in `src/features/menu/presentation/usePublicMenu.ts` (depends on T008)

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Add component tests for `AdminMenuPage`, verify existing tests, and run `npm run verify`.

- [X] T017 [P] Write component tests for `AdminMenuPage` (category guarded delete, item M/L pricing validation, availability/visibility toggles, image fallback) in `tests/component/admin-menu-page.test.tsx`
- [ ] T018 Run `npm run verify` (`typecheck`, `lint`, `test`, `build`) and `firebase emulators:exec --only auth,firestore "npm run test:rules"` per [quickstart.md](quickstart.md)

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** → **Phase 3 (US1)** → **Phase 4 (US2)** → **Phase 5 (US3)**; **Phase 6 (US4)** can run in parallel after Phase 2 → **Phase 7 (Polish)**.
