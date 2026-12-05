# Implementation Plan: Table and QR Management

**Branch**: `004-table-qr-management` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/004-table-qr-management/spec.md`

## Summary

Upgrade the initial 8-table floor plan and QR generator into a persistent Firestore-backed feature.
Active `admin` users can view the 2x4 floor plan (plus entrance), create/edit tables with unique
normalized codes, activate/deactivate tables, preview/download/print QR cards, and rotate opaque
QR tokens — with every mutation atomically recording an `auditEvents` entry. Public customers
opening a QR link (`/?token=<qrToken>`) validate the table without login and see clear Vietnamese
guidance if the token is invalid, revoked, or the table is paused.

## Technical Context

**Language/Version**: TypeScript 5.x in strict mode; Node.js 22 LTS

**Primary Dependencies**: React 19, Vite 6, React Router 7, Firebase Web SDK (Firestore + Auth), `qrcode`, Zod

**Storage**: Cloud Firestore (`tables/{tableId}`, `auditEvents/{eventId}`); initial 8-table seed in `database/init/tables.init.json`

**Testing**: TypeScript `tsc --noEmit`, ESLint, Vitest, React Testing Library, `@firebase/rules-unit-testing`, Playwright

**Target Platform**: Modern mobile, tablet, and desktop browsers; Firebase Hosting

**Project Type**: Single responsive web application

**Performance Goals**: Realtime table list sync in Admin; public QR table validation completes within 2 seconds on normal connections

**Constraints**: Vietnamese-first UI; `admin`-only mutations enforced in `firestore.rules`; opaque non-sequential `qrToken`; no reservations, table merging, waiter assignment, or physical printing service

**Scale/Scope**: Single restaurant starting with 8 tables (`Bàn 1`–`Bàn 8`), expandable by admin

## Constitution Check

*GATE: Passed before Phase 0 and re-checked after Phase 1 design.*

| Principle | Evidence in this plan | Result |
|-----------|-----------------------|--------|
| I. Web-first table ordering | Customers open QR table URL directly without login; excluded reservation/merging features stay excluded | PASS |
| II. UI/state/data separation | `features/tables/domain` (models/repo), `features/tables/data` (Firestore + QR generator), `features/tables/presentation` (hooks/pages) | PASS |
| III. Firebase source of truth | `tables` and `auditEvents` stored in Firestore; `firestore.rules` enforces admin-only writes and prevents client audit tampering | PASS |
| IV. Testable lifecycle & rules | Unit, component, and `@firebase/rules-unit-testing` tests cover duplicate codes, token rotation, public validation, and rules | PASS |
| V. Simple Vietnamese UX | Vietnamese labels, Ngô Chicken palette (`design.md`), clear loading/empty/error states for public QR entry | PASS |

No constitution violation requires an exception.

## Project Structure

```text
database/init/
└── tables.init.json                   # Initial 8-table seed with opaque qrTokens

scripts/
└── seed-emulator.mjs                  # Seeds both users and tables into local Emulator

src/
├── app/routes/
│   └── PublicLayout.tsx               # Displays validated table name or neutral prompt
└── features/
    ├── foundation/presentation/pages/
    │   └── PublicFoundationPage.tsx   # Displays public table validation state (valid/inactive/invalid/error)
    └── tables/
        ├── domain/
        │   ├── table-layout.ts        # DiningTable, FloorPlanConfig, PublicTableResolution
        │   └── table-repository.ts    # TableRepository interface
        ├── data/
        │   ├── table-mapper.ts        # Zod schemas & Firestore mappers
        │   ├── firestore-table-repository.ts  # Firestore CRUD + atomic auditEvents batch
        │   └── qr-generator.ts        # QR DataURL & printable PNG card generator
        └── presentation/
            ├── useAdminTables.ts      # Realtime admin table list & mutations
            ├── usePublicTableEntry.ts # Public QR token validation hook
            └── pages/
                ├── AdminTableMapPage.tsx      # 2x4 floor plan, create/edit form, QR actions & rotate
                └── AdminTableMapPage.css

firestore.rules                        # Admin-only table/audit writes; public read for active QR lookup
firestore.indexes.json                 # Firestore indexes for tables queries

tests/
├── unit/
│   └── table-mapper-and-validation.test.ts
├── component/
│   ├── admin-table-map.test.tsx
│   └── public-table-entry.test.tsx
├── rules/
│   └── tables.rules.test.ts
└── e2e/
    └── table-qr-entry.spec.ts
```

## Phase 0 & Phase 1 Outcome

- [research.md](research.md) resolves opaque QR tokens, atomic audit logging, uniqueness validation, and public QR lookup rules.
- [data-model.md](data-model.md) defines `DiningTable`, `AuditEvent`, `TableInput`, and `PublicTableResolution`.
- [contracts/table-contracts.md](contracts/table-contracts.md) defines QR URLs, `TableRepository`, error codes, and Firestore rules invariants.
- [quickstart.md](quickstart.md) defines emulator seeding and validation scenarios.
