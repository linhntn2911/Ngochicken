# Implementation Plan: Customer Menu and Cart

**Branch**: `006-customer-menu-cart` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/006-customer-menu-cart/spec.md`

## Summary

Replace the placeholder body on valid table QR entry (`/?token=<qrToken>`) with the mobile-first
Vietnamese **Ngô Chicken** customer menu and cart experience. Guests browse active categories and
visible items realtime (including `M` / `L` drink sizes), filter/search (accent-insensitive), add
items with quantities (`1–20`) and notes (`<= 300` chars), recover their cart across reloads keyed by
`(sessionId, tableId)`, and receive clear warnings if a cart item becomes unavailable.

## Technical Context

**Language/Version**: TypeScript 5.x in strict mode; Node.js 22 LTS

**Primary Dependencies**: React 19, Vite 6, React Router 7, Firebase Web SDK (Anonymous Auth + Firestore), Zod

**Storage**: `localStorage` scoped by `(sessionId, tableId)` for temporary cart recovery; Cloud Firestore realtime subscription for `categories` & `menuItems`

**Testing**: TypeScript `tsc --noEmit`, ESLint, Vitest, React Testing Library, Playwright (`360px` & `430px`)

**Target Platform**: Mobile-first web (`360px+`), tablet and desktop responsive

**Project Type**: Single responsive web application

**Performance Goals**: Customer menu usable within 3 seconds on mobile; `>= 44px` touch targets; no horizontal overflow at `360px` / `430px`

**Constraints**: Vietnamese-first UI; Ngô Chicken palette (`design.md`); no login screen for customers; no final order submission, online payment, delivery address, or customer profile

## Constitution Check

*GATE: Passed before Phase 0 and re-checked after Phase 1 design.*

| Principle | Evidence in this plan | Result |
|-----------|-----------------------|--------|
| I. Web-first table ordering | QR opens table menu directly without login; delivery/payment stay excluded | PASS |
| II. UI/state/data separation | `features/cart/domain` (cart rules), `features/cart/data` (localStorage + anon session), `features/cart/presentation` + `CustomerMenuPage` | PASS |
| III. Firebase source of truth | Catalog comes realtime from Firestore; temporary cart stays local until Feature 06 order submission | PASS |
| IV. Testable lifecycle | Unit & component tests cover cart totals, M/L sizes, session isolation, and unavailable item blocking | PASS |
| V. Simple Vietnamese UX | Vietnamese copy, Ngô Chicken `#FAF5EC`/`#FFFFFF`/`#6B8E3D` palette, `44px` touch targets, sticky bottom cart bar | PASS |

## Project Structure

```text
src/
├── core/i18n/vi.ts                          # Vietnamese customer menu & cart strings
└── features/
    ├── foundation/presentation/pages/
    │   └── PublicFoundationPage.tsx         # Renders CustomerMenuPage when QR table is valid
    ├── menu/presentation/pages/
    │   ├── CustomerMenuPage.tsx             # Mobile-first category chips, search, item cards & M/L picker
    │   └── CustomerMenuPage.css
    └── cart/
        ├── domain/
        │   └── cart-entities.ts             # CartItem, CartState, pure cart operations & reconciliation
        ├── data/
        │   ├── anonymous-session.ts         # Silent Firebase Anonymous Auth / sessionId helper
        │   └── local-cart-storage.ts        # Scoped localStorage persistence (sessionId + tableId)
        └── presentation/
            ├── useCustomerCart.ts           # Cart state, catalog reconciliation & persistence hook
            ├── CartDrawer.tsx               # Mobile bottom-sheet / drawer for quantity, notes & subtotal
            └── CartDrawer.css

tests/
├── unit/
│   └── cart-store.test.ts
├── component/
│   └── customer-menu-and-cart.test.tsx
└── e2e/
    └── customer-menu-cart.spec.ts
```

## Phase 0 & Phase 1 Outcome

- [research.md](research.md) resolves silent anonymous session identity, scoped cart storage, M/L line-item keys, and live catalog reconciliation.
- [data-model.md](data-model.md) defines `CustomerTableSession`, `CartItem`, and `CartState`.
- [contracts/cart-contracts.md](contracts/cart-contracts.md) defines cart operations, storage keys, and mobile-first UI contracts.
- [quickstart.md](quickstart.md) defines manual & automated validation scenarios.
