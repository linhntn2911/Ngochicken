# Implementation Plan: Website QR Ordering at Table

**Branch**: `001-qr-table-ordering` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-qr-table-ordering/spec.md`

## Summary

Build one responsive Vietnamese web application for two experiences: customer QR ordering and
admin order/restaurant management. Use a feature-first React/TypeScript architecture,
Firebase-managed identity, realtime data and hosting, plus trusted backend commands for order
creation, price calculation, idempotency and status transitions. The design supports approximately
100 visitors per day, 20 simultaneous customer sessions and about 50 menu images without a VPS.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 22 LTS

**Primary Dependencies**: React, Vite, React Router, Firebase Web SDK, Firebase Admin SDK and Cloud
Functions runtime; Zod for boundary validation; a lightweight client store for cart/session state;
QR generation and chart libraries limited to the relevant admin screens

**Storage**: Cloud Firestore for business data, Cloud Storage for optimized menu images, browser
storage only for temporary cart/session recovery

**Testing**: Vitest and React Testing Library for unit/component tests; Firebase Local Emulator Suite
and rules-unit-testing for integration/security tests; Playwright for browser end-to-end scenarios

**Target Platform**: Modern mobile and desktop browsers; static web hosting plus managed serverless
functions

**Project Type**: Single responsive web application with managed backend functions

**Performance Goals**: 95% of menu visits usable within 3 seconds on ordinary mobile connections;
95% of status changes visible within 2 seconds on stable connections; production bundle split by
customer/admin route

**Constraints**: Vietnamese-first UI; no delivery, GPS, drivers, SMS/OTP, online payment or native
mobile app; no self-managed VPS; protected totals and state transitions; low operating cost; billing-enabled managed services may be required and must have usage alerts

**Scale/Scope**: One restaurant, at least 100 visitors/day, 20 simultaneous customer sessions,
approximately 50 menu images, one internal role (`admin`), six order states and one deployed web codebase

## Constitution Check

*GATE: Passed before Phase 0 and re-checked after Phase 1 design.*

| Principle | Design evidence | Result |
|-----------|-----------------|--------|
| Web-first table ordering | One responsive web SPA; QR carries table context; excluded delivery/mobile features remain excluded | PASS |
| UI/state/data separation | Feature modules separate domain, data adapters and presentation/view-model hooks | PASS |
| Firebase source of truth | Firestore owns business records; client cart remains temporary; rules and backend commands protect writes | PASS |
| Testable order lifecycle | Explicit transition matrix, transaction-backed history and emulator/E2E tests | PASS |
| Vietnamese accessible UX | Vietnamese default, semantic responsive UI, Vietnamese-capable font and explicit error/empty/loading states | PASS |

No constitution violation requires an exception.

## Project Structure

### Documentation (this feature)

```text
specs/001-qr-table-ordering/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── application-contracts.md
├── checklists/
│   └── requirements.md
└── tasks.md                 # Created by $speckit-tasks, not this command
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   ├── providers.tsx
│   └── route-guards/
├── core/
│   ├── config/
│   ├── firebase/
│   ├── errors/
│   ├── theme/
│   ├── ui/
│   └── utils/
├── features/
│   ├── auth/
│   ├── tables/
│   ├── menu/
│   ├── cart/
│   ├── orders/
│   ├── reviews/
│   ├── notifications/
│   └── reports/
└── assets/

functions/
├── src/
│   ├── orders/
│   ├── reviews/
│   ├── shared/
│   └── index.ts
└── tests/

tests/
├── unit/
├── component/
├── integration/
├── rules/
└── e2e/

public/
├── fonts/
└── images/

database/
├── init/                    # Base database schema/seed definitions
└── migration/               # Incremental additions: <NNN>-<YYYY-MM-DD>-<mo-ta>

firestore.rules
firestore.indexes.json
storage.rules
firebase.json
```

Each feature uses the following internal shape where applicable:

```text
feature/
├── domain/
│   ├── entities/
│   └── repositories/
├── data/
│   ├── models/
│   └── repositories/
└── presentation/
    ├── components/
    ├── pages/
    └── view-models/
```

**Structure Decision**: Use one web application rather than separate customer/admin builds.
Route-level code splitting keeps customer downloads small. Business features own their domain,
Firebase adapter and presentation code. Trusted commands live in `functions/`; screens never call
raw database operations directly.

## Phase 0: Research Outcome

The decisions and alternatives are documented in [research.md](research.md). All technical unknowns
were resolved before design. The key security decision is to use anonymous customer identities and
trusted backend commands for price-sensitive and lifecycle-sensitive writes.

## Phase 1: Design Outcome

- [data-model.md](data-model.md) defines collections, fields, validation, indexes, ownership and the
  complete order-state transition matrix.
- [contracts/application-contracts.md](contracts/application-contracts.md) defines browser routes,
  role gates, callable command payloads/results and realtime query contracts.
- [quickstart.md](quickstart.md) defines local setup and end-to-end validation scenarios.

### Post-design Constitution Re-check

The detailed design still passes all five principles. Backend commands add a managed trust boundary,
not a self-managed server or a new user-facing application. The data model preserves Firestore as the
source of truth, while the source tree enforces UI/state/data separation. No scope exclusion is
reintroduced.

