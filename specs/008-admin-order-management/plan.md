# Implementation Plan: Admin Order Management

**Branch**: `008-admin-order-management` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/008-admin-order-management/spec.md`

## Summary

Deliver `/admin/orders` (`AdminOrdersPage`) with realtime Firestore `onSnapshot` order queue and
recent-orders list, order detail drawer/panel with status timeline, search by `orderCode`, filters by
table/status/date range, cursor pagination for older orders, and atomic `runTransaction` lifecycle
transitions (`new → confirmed/rejected`, `confirmed → preparing → ready → completed`) with mandatory
Vietnamese rejection reasons, optimistic conflict detection (`expectedFromStatus`), `statusEvents` +
`auditEvents` persistence, and strict `firestore.rules` enforcement.

## Technical Context

**Language/Version**: TypeScript 5.x in strict mode; Node.js 22 LTS

**Primary Dependencies**: React 19, Vite 6, React Router 7, Firebase Web SDK (Firestore realtime `onSnapshot`, `runTransaction`, cursor pagination), Zod

**Storage**: Cloud Firestore (`orders/{orderId}`, `orders/{orderId}/statusEvents/{eventId}`, `auditEvents/{eventId}`)

**Testing**: TypeScript `tsc --noEmit`, ESLint, Vitest, React Testing Library, `@firebase/rules-unit-testing`

**Target Platform**: Mobile-first web (`360px+`), tablet and desktop admin console

**Project Type**: Single responsive web application

**Performance Goals**: New customer orders appear in the admin queue within 3 seconds; transitions commit with immediate feedback

**Constraints**: Vietnamese-first UI; Ngô Chicken palette; single `admin` role (Constitution v2.0.0); no per-item cooking status, kitchen printer, inventory deduction, refunds, or order deletion

## Constitution Check

*GATE: Passed before Phase 0 and re-checked after Phase 1 design.*

| Principle | Evidence in this plan | Result |
|-----------|-----------------------|--------|
| I. Web-first table ordering | Single web app serving `/admin/orders`; excluded items remain out of scope | PASS |
| II. UI/state/data separation | `features/orders/domain` (transition rules), `features/orders/data` (realtime + transaction), `features/orders/presentation` (hooks & `AdminOrdersPage`) | PASS |
| III. Firebase source of truth | `orders`, `statusEvents`, and `auditEvents` updated atomically; `firestore.rules` enforces `isActiveAdmin()` and valid state transitions | PASS |
| IV. Testable lifecycle | Transition unit tests, admin UI component tests, and `firestore.rules` transition/role tests | PASS |
| V. Simple Vietnamese UX | Vietnamese status labels, mandatory rejection reason prompt, conflict recovery, empty filter states | PASS |

## Project Structure

```text
src/
├── app/
│   └── router.tsx                                         # Wire /admin/orders -> AdminOrdersPage
├── core/i18n/vi.ts                                        # Vietnamese admin order labels, actions & errors
└── features/orders/
    ├── domain/
    │   ├── order-entities.ts                              # Extend OrderStatus (6 states), Order & OrderStatusEvent
    │   ├── order-transitions.ts                           # ALLOWED_ORDER_TRANSITIONS, validateTransition, rejection reason rules
    │   └── order-repository.ts                            # AdminOrderRepository & TransitionOrderRequest
    ├── data/
    │   ├── order-mapper.ts                                # Map lifecycle timestamps, rejectionReason, statusEvents & ADMIN_ORDER_* errors
    │   └── firestore-order-repository.ts                  # subscribeRecentOrders, fetchMoreOrders, subscribeOrderStatusEvents, transitionOrderStatus
    └── presentation/
        ├── useAdminOrders.ts                              # Realtime list, search/table/status/date filters, pagination & transition state
        ├── OrderDetailPanel.tsx                           # Order items, notes, rejectionReason, status history & action buttons
        └── pages/
            ├── AdminOrdersPage.tsx                        # Active queue, recent list, filters, detail panel & rejection modal/box
            └── AdminOrdersPage.css

firestore.rules                                            # Strict admin-only order updates & valid transitions
firestore.indexes.json                                     # Indexes supporting table/status/createdAt queries

tests/
├── unit/
│   └── order-transitions.test.ts
├── component/
│   └── admin-orders-page.test.tsx
└── rules/
    └── orders.rules.test.ts
```

## Phase 0 & Phase 1 Outcome

- [research.md](research.md) documents realtime `onSnapshot` + cursor pagination, atomic `runTransaction` with `expectedFromStatus`, and strict `firestore.rules` transition enforcement.
- [data-model.md](data-model.md) defines extended `Order` lifecycle fields, `OrderStatusEvent`, and `AuditEvent`.
- [contracts/admin-order-contracts.md](contracts/admin-order-contracts.md) defines `ALLOWED_ORDER_TRANSITIONS`, `AdminOrderRepository`, `ADMIN_ORDER_*` error codes, and `firestore.rules` invariants.
- [quickstart.md](quickstart.md) defines local and automated validation steps.
