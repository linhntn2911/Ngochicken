# Implementation Plan: Menu Catalog Management

**Branch**: `005-menu-catalog-management` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/005-menu-catalog-management/spec.md`

## Summary

Build persistent category and menu-item management for `Ngô Chicken` at `/admin/menu`, backed by
Cloud Firestore (`categories`, `menuItems`, `auditEvents`), Cloud Storage for optimized item images,
and `database/init/menu.init.json` seeded with the restaurant's real 11-category menu (including
`M` / `L` size pricing for drinks). Enforce guarded category deletion, positive integer VND pricing,
public read rules for active/visible catalog items only, and admin-only writes with audit logging.

## Technical Context

**Language/Version**: TypeScript 5.x in strict mode; Node.js 22 LTS

**Primary Dependencies**: React 19, Vite 6, React Router 7, Firebase Web SDK (Firestore + Storage + Auth), Zod

**Storage**: Cloud Firestore (`categories/{categoryId}`, `menuItems/{itemId}`, `auditEvents/{eventId}`), Cloud Storage (`menu-items/{itemId}/...`), initial seed in `database/init/menu.init.json`

**Testing**: TypeScript `tsc --noEmit`, ESLint, Vitest, React Testing Library, `@firebase/rules-unit-testing`, Playwright

**Target Platform**: Modern mobile, tablet, and desktop browsers; Firebase Hosting

**Project Type**: Single responsive web application

**Performance Goals**: ~50 menu items with compressed images load smoothly on mobile `360px+`; client-side image resize/compression before upload

**Constraints**: Vietnamese-first UI; Ngô Chicken palette (`design.md`); positive integer VND prices; `admin`-only writes; no inventory, recipes, complex modifiers/toppings, coupons, or multi-branch menus

**Scale/Scope**: 11 initial categories, ~57 initial menu items from Ngô Chicken's real menu, 1 admin management page (`/admin/menu`)

## Constitution Check

*GATE: Passed before Phase 0 and re-checked after Phase 1 design.*

| Principle | Evidence in this plan | Result |
|-----------|-----------------------|--------|
| I. Web-first table ordering | Public catalog read model supports QR ordering without login; excluded inventory/promotions stay excluded | PASS |
| II. UI/state/data separation | `features/menu/domain`, `features/menu/data` (Firestore + Storage + image optimizer), `features/menu/presentation` | PASS |
| III. Firebase source of truth | `categories` and `menuItems` in Firestore; `firestore.rules` and `storage.rules` enforce admin-only writes | PASS |
| IV. Testable lifecycle & rules | Unit, component, and `@firebase/rules-unit-testing` tests verify validation, guarded delete, and public read isolation | PASS |
| V. Simple Vietnamese UX | Vietnamese forms, Ngô Chicken tokens (`design.md`), safe placeholder fallback `/images/menu-placeholder.svg` | PASS |

## Project Structure

```text
database/init/
└── menu.init.json                     # 11 categories & ~57 real Ngô Chicken menu items

public/images/
└── menu-placeholder.svg               # Lightweight Ngô Chicken fallback image

scripts/
└── seed-emulator.mjs                  # Extended to seed categories & menuItems

src/
├── app/router.tsx                     # Wire /admin/menu to AdminMenuPage
└── features/menu/
    ├── domain/
    │   ├── menu-entities.ts           # MenuCategory, MenuItem, MenuItemVariant, inputs
    │   └── menu-repository.ts         # MenuRepository interface
    ├── data/
    │   ├── menu-mapper.ts             # Zod validation, price/variant checks, mappers
    │   ├── image-optimizer.ts         # Client-side resize/compress & MIME/size guard
    │   └── firestore-menu-repository.ts
    └── presentation/
        ├── useAdminMenu.ts
        ├── usePublicMenu.ts
        └── pages/
            ├── AdminMenuPage.tsx
            └── AdminMenuPage.css

firestore.rules                        # Public read active/visible only; admin write + auditEvents
storage.rules                          # Public read menu images; admin write <= 2MB image/*
firestore.indexes.json                 # Composite indexes for active/visible menu queries

tests/
├── unit/
│   └── menu-mapper-and-validation.test.ts
├── component/
│   └── admin-menu-page.test.tsx
└── rules/
    └── menu.rules.test.ts
```

## Phase 0 & Phase 1 Outcome

- [research.md](research.md) resolves `M`/`L` drink pricing, client-side image optimization, guarded category deletion, and public read rules.
- [data-model.md](data-model.md) defines `MenuCategory`, `MenuItem`, `MenuItemVariant`, and `AuditEvent` actions.
- [contracts/menu-contracts.md](contracts/menu-contracts.md) defines `MenuRepository`, `MENU_*` error codes, and Firestore/Storage rule invariants.
- [quickstart.md](quickstart.md) defines emulator seeding and validation steps.
