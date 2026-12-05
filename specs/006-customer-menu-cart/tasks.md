# Tasks: Customer Menu and Cart

**Input**: Design documents from `/specs/006-customer-menu-cart/`
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [cart-contracts.md](contracts/cart-contracts.md), [quickstart.md](quickstart.md)

**Tests**: Included as required by [spec.md](spec.md) (`SC-001`–`SC-006`).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add Vietnamese customer menu and cart strings to `src/core/i18n/vi.ts`.

- [X] T001 Add Vietnamese customer menu browsing, search, M/L size selection, cart drawer, empty/unavailable warnings, and sticky bottom bar strings to `src/core/i18n/vi.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core cart domain rules, silent anonymous session helper, and scoped `localStorage` persistence.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T002 [P] Define `CustomerTableSession` (`CustomerTableSession.sessionId`, `CustomerTableSession.tableId`, `CustomerTableSession.tableName`), `CartItem` (`CartItem.lineKey`, `CartItem.menuItemId`, `CartItem.name`, `CartItem.sizeLabel`, `CartItem.unitPriceVnd`, `CartItem.quantity`, `CartItem.note`, `CartItem.isAvailable`), and `CartState` (`CartState.items`, `CartState.totalQuantity`, `CartState.subtotalVnd`, `CartState.hasUnavailableItems` per [data-model.md](data-model.md)) plus pure cart/reconciliation functions in `src/features/cart/domain/cart-entities.ts`
- [X] T003 [P] Implement silent `getAnonymousSessionId()` (`signInAnonymously` with `sessionStorage` fallback) in `src/features/cart/data/anonymous-session.ts`
- [X] T004 [P] Implement scoped `loadCartFromStorage` / `saveCartToStorage` keyed by `(sessionId, tableId)` in `src/features/cart/data/local-cart-storage.ts` (depends on T002)

**Checkpoint**: Cart domain, anonymous session, and scoped storage are ready.

---

## Phase 3: User Story 1 - Khách quét QR xem thực đơn theo bàn không cần đăng nhập (Priority: P1) 🎯 MVP

**Goal**: Render the mobile-first **Ngô Chicken** menu on valid table QR entry (`/?token=...`) with category filtering, accent-insensitive search, and clear unavailable badges without login.

**Independent Test**: Open `/?token=<valid-active>`, verify all active categories and visible items appear in Vietnamese without login, filter by category and search, and confirm unavailable items cannot be added.

### Implementation for User Story 1

- [X] T005 [US1] Implement `CustomerMenuPage` and mobile-first Ngô Chicken styles (`>= 360px`, horizontal category chips, search input, item cards with `/images/menu-placeholder.svg` fallback and `Tạm hết` badge) in `src/features/menu/presentation/pages/CustomerMenuPage.tsx` and `CustomerMenuPage.css` (depends on T001)
- [X] T006 [US1] Wire `PublicFoundationPage.tsx` to render `CustomerMenuPage` when `resolution.status === 'valid'` in `src/features/foundation/presentation/pages/PublicFoundationPage.tsx` (depends on T005)

**Checkpoint**: Guests scanning a valid QR immediately see the live Ngô Chicken menu.

---

## Phase 4: User Story 2 - Khách chọn món, cỡ đồ uống, số lượng và ghi chú vào giỏ hàng (Priority: P1)

**Goal**: Let guests add items (selecting `M` or `L` size for drinks), adjust quantities (`1–20`), edit per-item notes (`<= 300` chars), and view live subtotal in a sticky bottom bar and cart drawer.

**Independent Test**: Add a food item and a `Size L` drink with note, change quantities, remove items, verify subtotal updates, and confirm empty cart disables continuing.

### Implementation for User Story 2

- [X] T007 [US2] Implement `useCustomerCart` hook connecting `cart-entities.ts`, `anonymous-session.ts`, `local-cart-storage.ts`, and live catalog reconciliation in `src/features/cart/presentation/useCustomerCart.ts` (depends on T002, T003, T004)
- [X] T008 [US2] Implement `CartDrawer` bottom-sheet/drawer (quantity steppers, per-item note input, subtotal, unavailable-item alert, empty-cart state, disabled submit placeholder for Feature 06) in `src/features/cart/presentation/CartDrawer.tsx` and `CartDrawer.css` (depends on T001, T002)
- [X] T009 [US2] Integrate `useCustomerCart`, inline `M` / `L` size selector, sticky bottom cart bar, and `CartDrawer` into `src/features/menu/presentation/pages/CustomerMenuPage.tsx` and `CustomerMenuPage.css` (depends on T005, T007, T008)

**Checkpoint**: Full customer browsing, M/L selection, notes, and cart subtotal preview work on mobile.

---

## Phase 5: User Story 3 - Khôi phục giỏ hàng cục bộ theo đúng bàn và phiên khách (Priority: P2)

**Goal**: Verify cart recovery across reloads per `(sessionId, tableId)` and live reconciliation when an item in the cart becomes unavailable.

**Independent Test**: Unit & component tests prove session/table isolation and unavailable-item blocking.

### Tests for User Story 3

- [X] T010 [P] [US3] Write unit tests for `cart-entities.ts` and `local-cart-storage.ts` (M/L keys, quantity clamp 1–20, note trim/300 chars, session/table isolation, catalog reconciliation) in `tests/unit/cart-store.test.ts`

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Component & E2E mobile tests and full verification gate.

- [X] T011 [P] Write component tests for `CustomerMenuPage` + `CartDrawer` (category filter, search, M/L add, quantity/note, unavailable warning, empty cart guard) in `tests/component/customer-menu-and-cart.test.tsx`
- [X] T012 [P] Update `tests/component/public-table-entry.test.tsx` if needed for valid table menu rendering and add mobile (`360px`, `430px`) E2E smoke test in `tests/e2e/customer-menu-cart.spec.ts`
- [X] T013 Run `npm run verify` (`typecheck`, `lint`, `test`, `build`) per [quickstart.md](quickstart.md)

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** → **Phase 3 (US1)** → **Phase 4 (US2)** → **Phase 5 (US3)** → **Phase 6 (Polish)**.
