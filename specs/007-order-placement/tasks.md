---

description: "Task list for 007-order-placement implementation"
---

# Tasks: Order Placement

**Input**: Design documents from `/specs/007-order-placement/`
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/order-placement-contracts.md](contracts/order-placement-contracts.md), [quickstart.md](quickstart.md)

**Tests**: Included per `FR-013` and `plan.md` (unit pricing/validation tests, component placement flow tests, and Firestore security rules tests).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize order feature directory structure and Vietnamese localization strings

- [X] T001 Create feature directory structure under `src/features/orders/domain/`, `src/features/orders/data/`, and `src/features/orders/presentation/` per `plan.md`
- [X] T002 [P] Add Vietnamese order placement, confirmation (`NC-YYYYMMDD-XXXX`, `Đơn mới`), and `ORDER_*` error strings in `src/core/i18n/vi.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core domain types, repository contracts, validation schemas, and Firestore indexes required before any user story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 Define `Order`, `OrderItem`, `OrderStatusEvent`, `OrderIdempotencyRecord`, and `generateOrderCode` in `src/features/orders/domain/order-entities.ts` (citing `data-model.md`: `Order.id`, `Order.orderCode`, `Order.tableId`, `Order.tableName`, `Order.customerUid`, `Order.status`, `Order.items`, `Order.itemCount`, `Order.totalAmountVnd`, `Order.idempotencyKey`, `Order.createdAt`, `Order.updatedAt`, `OrderItem.menuItemId`, `OrderItem.name`, `OrderItem.sizeLabel`, `OrderItem.unitPriceVnd`, `OrderItem.quantity`, `OrderItem.note`, `OrderItem.lineTotalVnd`, `OrderStatusEvent.fromStatus`, `OrderStatusEvent.toStatus`, `OrderStatusEvent.actorUid`, `OrderStatusEvent.actorRole`, `OrderStatusEvent.createdAt`, `OrderIdempotencyRecord.customerUid`, `OrderIdempotencyRecord.idempotencyKey`, `OrderIdempotencyRecord.orderId`, `OrderIdempotencyRecord.createdAt`)
- [X] T004 [P] Define `PlaceOrderRequest`, `OrderRepository`, and `OrderPlacementErrorCode` (`ORDER_EMPTY_OR_INVALID`, `ORDER_TABLE_UNAVAILABLE`, `ORDER_ITEM_UNAVAILABLE`, `ORDER_NETWORK_ERROR`) in `src/features/orders/domain/order-repository.ts` per `contracts/order-placement-contracts.md`
- [X] T005 [P] Implement Zod request/document schemas and Vietnamese error mapper in `src/features/orders/data/order-mapper.ts` (citing `data-model.md`: `Order.items`, `Order.idempotencyKey`, `OrderItem.quantity`, `OrderItem.note`, `OrderItem.sizeLabel`)
- [X] T006 [P] Add composite Firestore indexes for customer and admin order queries in `firestore.indexes.json`

**Checkpoint**: Foundation ready — user story implementation can now proceed

---

## Phase 3: User Story 1 - Khách hàng gửi đơn đặt món và nhận xác nhận (Priority: P1) 🎯 MVP

**Goal**: Khách hàng gửi đơn từ giỏ hàng, giỏ hàng của bàn hiện tại được làm trống khi thành công, và màn hình xác nhận đơn bằng tiếng Việt hiển thị đầy đủ mã đơn, tên bàn, danh sách món, tổng tiền và trạng thái `đơn mới`.

**Independent Test**: Mở giỏ hàng có ít nhất một món hợp lệ trên một bàn đang hoạt động, bấm gửi đơn và xác nhận nhận được mã đơn `NC-YYYYMMDD-XXXX`, đúng tên bàn, đúng tổng tiền, trạng thái `Đơn mới`, và giỏ hàng được làm trống.

### Tests for User Story 1

- [X] T007 [P] [US1] Write component tests for cart submission, cart clearing on success, and `OrderConfirmationView` rendering in `tests/component/order-placement-flow.test.tsx`

### Implementation for User Story 1

- [X] T008 [US1] Implement `usePlaceOrder` hook managing submission state, confirmation order state, and checkout `idempotencyKey` in `src/features/orders/presentation/usePlaceOrder.ts`
- [X] T009 [P] [US1] Create `OrderConfirmationView` component and styles displaying `Order.orderCode`, `Order.tableName`, `Order.items`, `Order.totalAmountVnd`, and `Order.status` (citing `data-model.md`) in `src/features/orders/presentation/OrderConfirmationView.tsx` and `src/features/orders/presentation/OrderConfirmationView.css`
- [X] T010 [US1] Wire order submit action, loading state, and inline error feedback in `src/features/cart/presentation/CartDrawer.tsx`
- [X] T011 [US1] Connect `usePlaceOrder` submission, clear table cart on confirmed order, and render `OrderConfirmationView` in `src/features/menu/presentation/pages/CustomerMenuPage.tsx`

**Checkpoint**: User Story 1 is functional and independently testable with mocked or live repository

---

## Phase 4: User Story 2 - Tính giá tin cậy, kiểm tra lại khả dụng và chống tạo đơn trùng (Priority: P1)

**Goal**: Tự đọc lại bàn, danh mục, trạng thái còn bán và đơn giá hiện hành (bao gồm cỡ `M`/`L`) trong Firestore transaction, bỏ qua mọi giá từ trình duyệt, đồng thời dùng `idempotencyKey` để chống tạo đơn trùng khi bấm đúp hoặc retry sau lỗi mạng.

**Independent Test**: Gửi đơn với giá bị sửa từ trình duyệt để xác nhận tổng tiền được tính theo thực đơn thật; gửi lặp lại cùng `idempotencyKey` để xác nhận chỉ tạo tối đa 1 đơn; thử gửi đơn khi món hết hoặc bàn khóa để xác nhận bị từ chối với lỗi tiếng Việt.

### Tests for User Story 2

- [X] T012 [P] [US2] Write unit tests for authoritative pricing (including `M`/`L` sizes), unavailable item/inactive table rejection, and idempotency deduplication in `tests/unit/order-pricing-and-validation.test.ts`

### Implementation for User Story 2

- [X] T013 [US2] Implement pure authoritative pricing, table/menu availability validation, and immutable `OrderItem` snapshot builder in `src/features/orders/domain/order-pricing.ts` (citing `data-model.md`: `Order.tableId`, `Order.tableName`, `Order.items`, `Order.itemCount`, `Order.totalAmountVnd`, `OrderItem.menuItemId`, `OrderItem.name`, `OrderItem.sizeLabel`, `OrderItem.unitPriceVnd`, `OrderItem.quantity`, `OrderItem.note`, `OrderItem.lineTotalVnd`)
- [X] T014 [US2] Implement `FirestoreOrderRepository.placeOrder` using `runTransaction` with `signInAnonymously` fallback, `orderIdempotency` check/write, live `tables/{tableId}`, `menuItems/{itemId}`, and `categories/{categoryId}` re-read, and authoritative `Order` creation in `src/features/orders/data/firestore-order-repository.ts` (citing `data-model.md`: `Order.id`, `Order.orderCode`, `Order.status`, `Order.customerUid`, `Order.idempotencyKey`, `Order.createdAt`, `Order.updatedAt`, `OrderIdempotencyRecord.customerUid`, `OrderIdempotencyRecord.idempotencyKey`, `OrderIdempotencyRecord.orderId`, `OrderIdempotencyRecord.createdAt`)
- [X] T015 [US2] Preserve cart items and `idempotencyKey` on `ORDER_NETWORK_ERROR` retry and surface clear Vietnamese recovery prompts in `src/features/orders/presentation/usePlaceOrder.ts` and `src/features/cart/presentation/CartDrawer.tsx`

**Checkpoint**: User Stories 1 and 2 work end-to-end with authoritative pricing and idempotent retries

---

## Phase 5: User Story 3 - Bảo vệ quyền xem đơn và ghi nhận sự kiện trạng thái khởi đầu (Priority: P2)

**Goal**: Ghi nguyên tử sự kiện trạng thái đầu tiên (`null → new`) cùng đơn hàng và cô lập quyền đọc/sửa đơn trong `firestore.rules` sao cho mỗi phiên khách chỉ đọc được đơn do chính mình tạo.

**Independent Test**: Tạo đơn ở phiên khách A, xác nhận tồn tại sự kiện `fromStatus: null, toStatus: 'new'`; kiểm tra phiên khách B (hoặc chưa đăng nhập) không thể đọc hoặc sửa đơn và sự kiện của khách A.

### Tests for User Story 3

- [X] T016 [P] [US3] Write `@firebase/rules-unit-testing` specs for owner-only `orders`, `statusEvents`, and `orderIdempotency` reads, validated `new` creation, and immutable update/delete denial in `tests/rules/orders.rules.test.ts`

### Implementation for User Story 3

- [X] T017 [US3] Atomically write initial `OrderStatusEvent` (`OrderStatusEvent.fromStatus`, `OrderStatusEvent.toStatus`, `OrderStatusEvent.actorUid`, `OrderStatusEvent.actorRole`, `OrderStatusEvent.createdAt` per `data-model.md`) inside `FirestoreOrderRepository.placeOrder` transaction in `src/features/orders/data/firestore-order-repository.ts`
- [X] T018 [US3] Add `orders/{orderId}`, `orders/{orderId}/statusEvents/{eventId}`, and `orderIdempotency/{keyId}` security rules in `firestore.rules` (citing `data-model.md`: `Order.customerUid`, `Order.status`, `Order.totalAmountVnd`, `Order.items`, `OrderStatusEvent.fromStatus`, `OrderStatusEvent.toStatus`, `OrderStatusEvent.actorUid`, `OrderIdempotencyRecord.customerUid`)

**Checkpoint**: All user stories are complete, secured by Firestore rules, and independently verifiable

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Full verification across typecheck, lint, unit/component tests, build, and emulator rules

- [X] T019 Run `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run`, `vite build`) and resolve any type, lint, or build issues
- [X] T020 Run `firebase emulators:exec --only auth,firestore "npm run test:rules"` and validate `specs/007-order-placement/quickstart.md` flow on local emulator

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories
- **User Story 1 (Phase 3, P1)**: Depends on Foundational
- **User Story 2 (Phase 4, P1)**: Depends on Foundational; integrates with `CartDrawer` and `usePlaceOrder` from US1
- **User Story 3 (Phase 5, P2)**: Depends on Foundational and `FirestoreOrderRepository` from US2 (`T014`)
- **Polish (Phase 6)**: Depends on Phases 3, 4, and 5

### Parallel Opportunities

- `T001` and `T002` in Setup can run in parallel
- `T004`, `T005`, `T006` in Foundational can run in parallel after `T003`
- Within US1: `T007` and `T009` can run in parallel with `T008`
- Within US2: `T012` can run in parallel with `T013`
- Within US3: `T016` can run in parallel with `T017` and `T018`

---

## Parallel Example: User Story 1 & User Story 2

```bash
# US1 parallel tasks:
Task: "T007 [P] [US1] Write component tests in tests/component/order-placement-flow.test.tsx"
Task: "T009 [P] [US1] Create OrderConfirmationView in src/features/orders/presentation/OrderConfirmationView.tsx"

# US2 parallel tasks:
Task: "T012 [P] [US2] Write unit tests in tests/unit/order-pricing-and-validation.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2)

1. Complete Phase 1 (Setup) and Phase 2 (Foundational)
2. Complete Phase 3 (US1: Submit cart, clear cart, show Vietnamese confirmation)
3. Complete Phase 4 (US2: Authoritative Firestore transaction pricing, availability re-check, and idempotency)
4. Complete Phase 5 (US3: Atomic initial `statusEvent` and `firestore.rules` owner isolation)
5. Run Phase 6 (`npm run verify` and `npm run test:rules`)
