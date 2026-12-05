# Implementation Plan: Staff Authentication and Roles

**Branch**: `003-staff-auth-roles` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-staff-auth-roles/spec.md`

## Summary

Protect `/admin` and `/admin/*` routes and internal Firestore data so only authenticated, active
`admin` staff can access them. Implement a Vietnamese login page at `/staff/login`, session
hydration guards that never flash protected UI before verification completes, logout, safe
Vietnamese error messages, Firestore Security Rules blocking unauthenticated/anonymous/disabled
accounts and self role-escalation, and emulator-backed rules tests.

## Technical Context

**Language/Version**: TypeScript 5.x in strict mode; Node.js 22 LTS

**Primary Dependencies**: React 19, Vite 6, React Router 7, Firebase Web SDK (Auth + Firestore), Zod

**Storage**: Cloud Firestore (`users/{uid}` admin profiles); Firebase Auth session persistence in browser; initial local seed definition in `database/init/users.init.json`

**Testing**: TypeScript `tsc --noEmit`, ESLint, Vitest, React Testing Library, `@firebase/rules-unit-testing` with Firebase Local Emulator Suite, Playwright

**Target Platform**: Modern mobile, tablet, and desktop browsers; Firebase Hosting

**Project Type**: Single responsive web application

**Performance Goals**: Valid admin login completes and opens `/admin` within 5 seconds on normal connections; route guard shows `AppLoading` while hydrating so 0% of admin UI renders prematurely

**Constraints**: Vietnamese-first UI; `admin` is the sole internal role (Constitution v2.0.0); customer public routes remain accessible without login; no customer registration, SMS/OTP, social login, or staff-management CRUD screen

**Scale/Scope**: Single small restaurant (`Ngô Chicken`), small number of admin accounts, 1 protected route group (`/admin/*`), 1 login route (`/staff/login`), 1 Firestore collection (`users/{uid}`)

## Constitution Check

*GATE: Passed before Phase 0 and re-checked after Phase 1 design.*

| Principle | Evidence in this plan | Result |
|-----------|-----------------------|--------|
| I. Web-first table ordering | Customer QR routes stay public without login; only `/admin/*` is gated | PASS |
| II. UI/state/data separation | `features/auth/domain` (types/repo contract), `features/auth/data` (Firebase adapter), `features/auth/presentation` (hook/login page), `app/route-guards` | PASS |
| III. Firebase source of truth | `users/{uid}` in Firestore + Firebase Auth; `firestore.rules` enforces access independently of UI route guards | PASS |
| IV. Testable lifecycle & rules | Automated unit, component, and emulator security-rule tests verify role isolation | PASS |
| V. Simple Vietnamese UX | Vietnamese login form, Ngô Chicken tokens (`design.md`), safe Vietnamese error messages | PASS |

No constitution violation requires an exception.

## Project Structure

### Documentation (this feature)

```text
specs/003-staff-auth-roles/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── auth-contracts.md
├── checklists/
│   └── requirements.md
└── tasks.md                 # Created later by $speckit-tasks
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── router.tsx                     # Add /staff/login and wrap /admin* in RequireAdmin
│   ├── providers.tsx                  # Provide AuthSessionProvider
│   ├── route-guards/
│   │   ├── RequireAdmin.tsx           # Blocks render until auth + active admin verified
│   │   └── RedirectIfAdmin.tsx        # Redirects already-signed-in admin from /staff/login
│   └── routes/
│       └── AdminLayout.tsx            # Display current admin name + logout button
├── core/
│   └── i18n/
│       └── vi.ts                      # Add Vietnamese login, logout, and safe auth error copy
└── features/
    └── auth/
        ├── domain/
        │   ├── admin-profile.ts       # AdminProfile, AuthSessionState, LoginCredentials
        │   └── auth-repository.ts     # AuthRepository interface
        ├── data/
        │   ├── admin-profile-mapper.ts
        │   └── firebase-auth-repository.ts
        └── presentation/
            ├── AuthContext.tsx
            ├── useAuthSession.ts
            ├── pages/
            │   ├── AdminLoginPage.tsx
            │   └── AdminLoginPage.css

database/
└── init/
    └── users.init.json                # Initial local emulator admin seed template

firestore.rules                        # Allow active admin profile self-read; deny self role/status edits
tests/
├── unit/
│   └── auth-mapper-and-validation.test.ts
├── component/
│   ├── admin-login-page.test.tsx
│   └── require-admin-guard.test.tsx
├── rules/
│   └── users-auth.rules.test.ts
└── e2e/
    └── admin-auth.spec.ts
```

**Structure Decision**: Keep authentication isolated under `src/features/auth/` with explicit
domain/data/presentation layers, expose session state via `AuthContext` to `RequireAdmin` and
`AdminLayout`, and enforce data authorization in `firestore.rules`.

## Phase 0: Research Outcome

[research.md](research.md) records the decisions for Firebase Auth + Firestore profile verification,
flicker-free route hydration, safe Vietnamese error mapping, and Firestore Security Rules testing.

## Phase 1: Design Outcome

- [data-model.md](data-model.md) defines `AdminProfile` (`users/{uid}`), `AuthSessionState`, and `LoginCredentials`.
- [contracts/auth-contracts.md](contracts/auth-contracts.md) defines routes, `AuthRepository`, guard behavior, error codes, and security rule invariants.
- [quickstart.md](quickstart.md) defines local emulator setup, seed accounts, and end-to-end validation.

### Post-design Constitution Re-check

Detailed design continues to pass all five constitution principles. Route guards only improve UX;
`firestore.rules` remains the authoritative enforcement boundary.
