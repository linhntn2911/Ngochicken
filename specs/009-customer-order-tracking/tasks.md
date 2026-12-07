---

description: "Task list for 009-customer-order-tracking implementation"
---

# Tasks: Customer Order Tracking

**Input**: Design documents from `/specs/009-customer-order-tracking/`
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/customer-order-tracking-contracts.md](contracts/customer-order-tracking-contracts.md), [quickstart.md](quickstart.md)

**Tests**: Included per `FR-009` and `plan.md` (component tests for realtime updates, history restoration, empty/error/terminal states).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`)
- Include exact file paths in descriptions

---

## Phase 1: Setup & Foundational

- [X] T001 [P] Add Vietnamese customer order tracking strings (`Đơn của tôi`, `Theo dõi đơn hàng`, empty/error/terminal labels) in `src/core/i18n/vi.ts`
- [X] T002 [P] Define `CustomerOrderTrackingRepository` interface in `src/features/orders/domain/order-repository.ts` per `contracts/customer-order-tracking-contracts.md`
- [X] T003 Implement `subscribeMyOrders` (anonymous auth + `where('customerUid', '==', uid)` + `orderBy('createdAt', 'desc')`) in `src/features/orders/data/firestore-order-repository.ts`

---

## Phase 2: User Story 1 & 2 - Theo dõi tiến độ realtime & Lịch sử phiên hiện tại (Priority: P1) 🎯 MVP

### Tests

- [X] T004 [P] [US1] Write component tests for realtime status updates, rejection reason display, current-session order history, empty/error/terminal states, and read-only tracking in `tests/component/customer-order-tracking.test.tsx`

### Implementation

- [X] T005 [US1] Implement `useCustomerOrders` hook subscribing to owned orders and selected order statusEvents with loading/error/retry states in `src/features/orders/presentation/useCustomerOrders.ts`
- [X] T006 [P] [US1] Create `CustomerOrderTrackingView` and styles displaying order list, selected order detail (`Order.orderCode`, `Order.tableName`, `Order.items`, `Order.totalAmountVnd`, `Order.status`, `Order.rejectionReason`), `OrderStatusEvent` timeline, and empty/error/terminal states in `src/features/orders/presentation/CustomerOrderTrackingView.tsx` and `src/features/orders/presentation/CustomerOrderTrackingView.css`
- [X] T007 [US1] Add **Theo dõi đơn hàng** action to `OrderConfirmationView` in `src/features/orders/presentation/OrderConfirmationView.tsx`
- [X] T008 [US2] Add **Đơn của tôi** button and wire `CustomerOrderTrackingView` in `src/features/menu/presentation/pages/CustomerMenuPage.tsx`

---

## Phase 3: User Story 3 & Verification (Priority: P2)

- [X] T009 [P] [US3] Verify `tests/rules/orders.rules.test.ts` covers same-table different-customer read isolation
- [X] T010 Run `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run`, `vite build`) and `npm run test:rules`
