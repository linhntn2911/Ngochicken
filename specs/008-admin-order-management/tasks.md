---

description: "Task list for 008-admin-order-management implementation"
---

# Tasks: Admin Order Management

**Input**: Design documents from `/specs/008-admin-order-management/`
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/admin-order-contracts.md](contracts/admin-order-contracts.md), [quickstart.md](quickstart.md)

**Tests**: Included per `FR-011` and `plan.md` (transition unit tests, admin orders component tests, and Firestore security rules tests).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize directory structure and Vietnamese admin order strings

- [X] T001 Create `src/features/orders/presentation/pages/` directory per `plan.md`
- [X] T002 [P] Add Vietnamese admin order statuses (`Đơn mới`, `Đã xác nhận`, `Đang chuẩn bị`, `Sẵn sàng`, `Hoàn tất`, `Đã từ chối`), action labels, rejection prompts, filter labels, and `ADMIN_ORDER_*` error messages in `src/core/i18n/vi.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Extend order entities, transition contracts, mappers, and Firestore indexes required by all stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 Extend `OrderStatus`, `Order`, and `OrderStatusEvent` types in `src/features/orders/domain/order-entities.ts` (citing `data-model.md`: `Order.status`, `Order.rejectionReason`, `Order.confirmedAt`, `Order.preparingAt`, `Order.readyAt`, `Order.completedAt`, `Order.rejectedAt`, `Order.updatedAt`, `OrderStatusEvent.fromStatus`, `OrderStatusEvent.toStatus`, `OrderStatusEvent.actorUid`, `OrderStatusEvent.actorRole`, `OrderStatusEvent.reason`, `OrderStatusEvent.createdAt`)
- [X] T004 [P] Define `TransitionOrderRequest`, `OrderHistoryPage`, `AdminOrderRepository`, and `AdminOrderErrorCode` in `src/features/orders/domain/order-repository.ts` per `contracts/admin-order-contracts.md`
- [X] T005 [P] Extend `mapOrderDoc`, add `mapOrderStatusEventDoc`, and add `createAdminOrderError` mapper in `src/features/orders/data/order-mapper.ts` (citing `data-model.md`: `Order.status`, `Order.rejectionReason`, `Order.confirmedAt`, `Order.preparingAt`, `Order.readyAt`, `Order.completedAt`, `Order.rejectedAt`, `Order.updatedAt`, `OrderStatusEvent.fromStatus`, `OrderStatusEvent.toStatus`, `OrderStatusEvent.actorUid`, `OrderStatusEvent.actorRole`, `OrderStatusEvent.reason`, `OrderStatusEvent.createdAt`)
- [X] T006 [P] Verify/add composite Firestore indexes for `orders` (`status + createdAt`, `tableId + createdAt`) in `firestore.indexes.json`

**Checkpoint**: Foundation ready — user story implementation can now proceed

---

## Phase 3: User Story 1 - Xem hàng đợi đơn hàng theo thời gian thực và chi tiết đơn (Priority: P1) 🎯 MVP

**Goal**: Quản trị viên xem hàng đợi đơn đang xử lý theo thời gian thực, danh sách đơn gần đây và chi tiết từng đơn (món, cỡ, ghi chú, tổng tiền, lịch sử trạng thái).

**Independent Test**: Tạo một đơn mới và xác nhận đơn tự động hiển thị trên `AdminOrdersPage` kèm đầy đủ chi tiết món, tổng tiền và lịch sử trạng thái.

### Implementation for User Story 1

- [X] T007 [US1] Implement `subscribeRecentOrders` and `subscribeOrderStatusEvents` in `src/features/orders/data/firestore-order-repository.ts`
- [X] T008 [US1] Implement `useAdminOrders` hook managing realtime active queue, recent list, selected order, and status history subscription in `src/features/orders/presentation/useAdminOrders.ts`
- [X] T009 [P] [US1] Create `OrderDetailPanel` displaying `Order` items, notes, `Order.rejectionReason`, and `OrderStatusEvent` timeline (citing `data-model.md`) in `src/features/orders/presentation/OrderDetailPanel.tsx`
- [X] T010 [US1] Create `AdminOrdersPage` and styles displaying realtime active queue and recent orders in `src/features/orders/presentation/pages/AdminOrdersPage.tsx` and `src/features/orders/presentation/pages/AdminOrdersPage.css`
- [X] T011 [US1] Wire `/admin/orders` route to `AdminOrdersPage` in `src/app/router.tsx`

**Checkpoint**: User Story 1 delivers live order monitoring and full order detail inspection

---

## Phase 4: User Story 2 - Xử lý vòng đời đơn hàng, lý do từ chối và chống xung đột (Priority: P1)

**Goal**: Quản trị viên xác nhận, từ chối (bắt buộc lý do tiếng Việt) và cập nhật tiến độ `confirmed → preparing → ready → completed` nguyên tử kèm lịch sử trạng thái, nhật ký kiểm toán và phát hiện xung đột.

**Independent Test**: Kiểm tra chuyển trạng thái tuần tự `new → confirmed → preparing → ready → completed`, chặn từ chối thiếu lý do, chặn chuyển lùi/nhảy cóc, và báo xung đột khi `expectedFromStatus` không khớp.

### Tests for User Story 2

- [X] T012 [P] [US2] Write unit tests for `ALLOWED_ORDER_TRANSITIONS`, backward/skipped/terminal rejection, mandatory `1–300` char rejection reason, and conflict detection in `tests/unit/order-transitions.test.ts`
- [X] T013 [P] [US2] Write component tests for realtime queue, `new → confirmed → preparing → ready → completed`, mandatory rejection reason guard, and conflict feedback in `tests/component/admin-orders-page.test.tsx`

### Implementation for User Story 2

- [X] T014 [US2] Implement `ALLOWED_ORDER_TRANSITIONS`, `validateOrderTransition`, and `normalizeRejectionReason` in `src/features/orders/domain/order-transitions.ts` (citing `data-model.md`: `Order.status`, `Order.rejectionReason`)
- [X] T015 [US2] Implement atomic `transitionOrderStatus` transaction in `src/features/orders/data/firestore-order-repository.ts` checking `expectedFromStatus`, updating `Order` milestone timestamps, and writing `OrderStatusEvent` and `AuditEvent` (citing `data-model.md`: `Order.confirmedAt`, `Order.preparingAt`, `Order.readyAt`, `Order.completedAt`, `Order.rejectedAt`, `Order.updatedAt`, `OrderStatusEvent.fromStatus`, `OrderStatusEvent.toStatus`, `OrderStatusEvent.actorUid`, `OrderStatusEvent.actorRole`, `OrderStatusEvent.reason`, `OrderStatusEvent.createdAt`, `AuditEvent.actorUid`, `AuditEvent.actorRole`, `AuditEvent.action`, `AuditEvent.entityType`, `AuditEvent.entityId`, `AuditEvent.details`, `AuditEvent.createdAt`)
- [X] T016 [US2] Wire transition buttons, mandatory Vietnamese rejection reason input/validation, and conflict alert banner in `src/features/orders/presentation/OrderDetailPanel.tsx` and `src/features/orders/presentation/pages/AdminOrdersPage.tsx`

**Checkpoint**: User Stories 1 and 2 support full lifecycle order management with atomic auditability

---

## Phase 5: User Story 3 - Tìm kiếm, lọc đơn hàng, phân trang lịch sử và bảo vệ quyền quản trị (Priority: P2)

**Goal**: Hỗ trợ tìm theo mã đơn, lọc theo bàn/trạng thái/khoảng ngày, phân trang dữ liệu lịch sử và khóa chuyển trạng thái chỉ cho `isActiveAdmin()` trong `firestore.rules`.

**Independent Test**: Lọc đơn theo mã/bàn/trạng thái/ngày và tải thêm trang tiếp theo; xác nhận phiên khách ẩn danh bị chặn cập nhật trạng thái đơn trong `tests/rules/orders.rules.test.ts`.

### Tests for User Story 3

- [X] T017 [P] [US3] Extend `tests/rules/orders.rules.test.ts` with tests for valid admin lifecycle transitions, invalid/backward/skipped transition denial, missing rejection reason denial, and customer transition denial

### Implementation for User Story 3

- [X] T018 [US3] Implement `fetchMoreOrders` cursor pagination in `src/features/orders/data/firestore-order-repository.ts` and wire search (`orderCode`), table/status/date-range filters, and pagination controls in `src/features/orders/presentation/useAdminOrders.ts` and `src/features/orders/presentation/pages/AdminOrdersPage.tsx`
- [X] T019 [US3] Update `orders/{orderId}` and `orders/{orderId}/statusEvents/{eventId}` rules in `firestore.rules` allowing `isActiveAdmin()` valid transitions, mandatory `rejectionReason`, and immutable snapshot preservation (citing `data-model.md`: `Order.status`, `Order.rejectionReason`, `OrderStatusEvent.actorUid`, `OrderStatusEvent.actorRole`)

**Checkpoint**: All user stories are complete, filtered/paginated, and secured by Firestore rules

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Full verification across typecheck, lint, unit/component tests, build, and emulator rules

- [X] T020 Run `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run`, `vite build`) and `npm run test:rules` against Firestore Emulator, then validate `specs/008-admin-order-management/quickstart.md`

---

## Dependencies & Execution Order

- **Setup (Phase 1)** → **Foundational (Phase 2)** → **US1 (Phase 3)** → **US2 (Phase 4)** → **US3 (Phase 5)** → **Polish (Phase 6)**
- Parallelizable tasks: `T002`, `T004`–`T006`, `T009`, `T012`–`T013`, `T017`.
