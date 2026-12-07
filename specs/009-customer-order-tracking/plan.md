# Implementation Plan: Customer Order Tracking

**Branch**: `009-customer-order-tracking` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/009-customer-order-tracking/spec.md`

## Summary

Provide customers with realtime order status tracking and current-session order history via
`CustomerOrderTrackingRepository.subscribeMyOrders` (`where('customerUid', '==', uid)`,
`orderBy('createdAt', 'desc')`) and `subscribeOrderStatusEvents`, rendered in
`CustomerOrderTrackingView` accessible from `OrderConfirmationView` and `CustomerMenuPage`.

## Technical Context

**Language/Version**: TypeScript 5.x in strict mode; Node.js 22 LTS

**Primary Dependencies**: React 19, Vite 6, Firebase Web SDK (Anonymous Auth + Firestore `onSnapshot`)

**Storage**: Cloud Firestore (`orders/{orderId}`, `orders/{orderId}/statusEvents/{eventId}`)

**Testing**: TypeScript `tsc --noEmit`, ESLint, Vitest, React Testing Library, `@firebase/rules-unit-testing`

**Target Platform**: Mobile-first web (`360px+`), tablet and desktop

**Project Type**: Single responsive web application

**Constraints**: Vietnamese-first UI; Ngô Chicken palette; owner-only read isolation (`customerUid == request.auth.uid`); read-only tracking (never creates orders)

## Constitution Check

| Principle | Evidence in this plan | Result |
|-----------|-----------------------|--------|
| I. Web-first table ordering | Integrated into customer table QR flow; no cross-device/SMS/delivery | PASS |
| II. UI/state/data separation | `CustomerOrderTrackingRepository` (`data`), `useCustomerOrders` (`presentation` hook), `CustomerOrderTrackingView` (`presentation` UI) | PASS |
| III. Firebase source of truth | Realtime `onSnapshot` scoped to `customerUid == auth.currentUser.uid` enforced by `firestore.rules` | PASS |
| IV. Testable lifecycle | Component tests for realtime updates, reload/empty/error/terminal states, and rules tests for same-table isolation | PASS |
| V. Simple Vietnamese UX | Vietnamese status badges, rejection reason, empty/error/retry states | PASS |

## Project Structure

```text
src/
├── core/i18n/vi.ts                                              # Vietnamese tracking & history strings
└── features/
    ├── menu/presentation/pages/CustomerMenuPage.tsx             # Add "Đơn của tôi" button & render CustomerOrderTrackingView
    └── orders/
        ├── domain/order-repository.ts                           # CustomerOrderTrackingRepository interface
        ├── data/firestore-order-repository.ts                   # subscribeMyOrders (anonymous auth + customerUid query)
        └── presentation/
            ├── useCustomerOrders.ts                             # Realtime owned orders + selected order statusEvents
            ├── OrderConfirmationView.tsx                        # Add "Theo dõi đơn hàng" button
            ├── CustomerOrderTrackingView.tsx                    # Order list, detail, timeline, rejectionReason, empty/error/terminal states
            └── CustomerOrderTrackingView.css

tests/
└── component/
    └── customer-order-tracking.test.tsx                         # Realtime updates, history, empty/error/terminal states
```
