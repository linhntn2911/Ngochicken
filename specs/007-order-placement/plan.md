# Implementation Plan: Order Placement

**Branch**: `007-order-placement` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/007-order-placement/spec.md`

## Summary

Convert a validated customer cart into one atomic, idempotent, server-priced `Order` in Cloud
Firestore (`orders/{orderId}`, `orders/{orderId}/statusEvents/{eventId}`, and
`orderIdempotency/{keyId}`). Re-read live table and menu catalog records inside a Firestore
transaction so browser-supplied prices are ignored, unavailable items or paused tables are rejected,
and retries with the same `idempotencyKey` return the existing order. Wire `CartDrawer` to submit
orders, clear the table's local cart on success, and display an `OrderConfirmationView`.

## Technical Context

**Language/Version**: TypeScript 5.x in strict mode; Node.js 22 LTS

**Primary Dependencies**: React 19, Vite 6, React Router 7, Firebase Web SDK (Auth + Firestore transactions), Zod

**Storage**: Cloud Firestore (`orders/{orderId}`, `orders/{orderId}/statusEvents/{eventId}`, `orderIdempotency/{keyId}`); local cart cleared on confirmed creation

**Testing**: TypeScript `tsc --noEmit`, ESLint, Vitest, React Testing Library, `@firebase/rules-unit-testing`, Playwright

**Target Platform**: Mobile-first web (`360px+`), tablet and desktop

**Project Type**: Single responsive web application

**Performance Goals**: Order submission completes and shows confirmation within 3 seconds on normal connections

**Constraints**: Vietnamese-first UI; Ngô Chicken palette (`design.md`); owner-only customer reads (`customerUid == request.auth.uid`); no admin confirmation UI, online payment, or multi-order history screen in this feature

## Constitution Check

*GATE: Passed before Phase 0 and re-checked after Phase 1 design.*

| Principle | Evidence in this plan | Result |
|-----------|-----------------------|--------|
| I. Web-first table ordering | QR guests submit in-store table orders without login; payment/delivery stay excluded | PASS |
| II. UI/state/data separation | `features/orders/domain` (pricing/snapshot/validation), `features/orders/data` (Firestore transaction), `features/orders/presentation` | PASS |
| III. Firebase source of truth | Orders, statusEvents, and idempotency keys stored atomically in Firestore; `firestore.rules` enforces owner-only reads and valid `new` order creation | PASS |
| IV. Testable lifecycle | Transaction unit tests, component tests, and `@firebase/rules-unit-testing` verify pricing, idempotency, and owner isolation | PASS |
| V. Simple Vietnamese UX | Vietnamese confirmation screen (`NC-YYYYMMDD-XXXX`), clear error recovery preserving cart & idempotencyKey | PASS |

## Project Structure

```text
src/
├── core/i18n/vi.ts                              # Vietnamese order placement & confirmation strings
└── features/
    ├── cart/presentation/
    │   └── CartDrawer.tsx                       # Enable submit button, pass idempotencyKey & loading/error states
    ├── menu/presentation/pages/
    │   └── CustomerMenuPage.tsx                 # Coordinate order submission & render OrderConfirmationView
    └── orders/
        ├── domain/
        │   ├── order-entities.ts                # Order, OrderItem, OrderStatusEvent, OrderCode generator
        │   ├── order-pricing.ts                 # Pure validation & authoritative price/snapshot calculation
        │   └── order-repository.ts              # OrderRepository interface
        ├── data/
        │   ├── order-mapper.ts                  # Zod request/doc validation & safe Vietnamese error mapper
        │   └── firestore-order-repository.ts    # Atomic runTransaction (idempotency + table/menu re-read + order + statusEvent)
        └── presentation/
            ├── usePlaceOrder.ts                 # Manages idempotencyKey across retries & submission state
            ├── OrderConfirmationView.tsx        # Vietnamese order receipt (orderCode, tableName, items, total, status 'new')
            └── OrderConfirmationView.css

firestore.rules                                  # Owner-only order/statusEvent read, validated create, immutable snapshots
firestore.indexes.json                           # Indexes for customer & admin order queries

tests/
├── unit/
│   └── order-pricing-and-validation.test.ts
├── component/
│   └── order-placement-flow.test.tsx
└── rules/
    └── orders.rules.test.ts
```

## Phase 0 & Phase 1 Outcome

- [research.md](research.md) documents atomic Firestore transactions with `orderIdempotency`, authoritative price re-read, and silent anonymous `auth.currentUser` guarantee.
- [data-model.md](data-model.md) defines `Order`, `OrderItem`, `OrderStatusEvent`, and `OrderIdempotencyRecord`.
- [contracts/order-placement-contracts.md](contracts/order-placement-contracts.md) defines `PlaceOrderInput`, `OrderRepository`, `ORDER_*` error codes, and `firestore.rules`.
- [quickstart.md](quickstart.md) defines local validation scenarios.
