# Implementation Plan: Project Foundation

**Branch**: `002-project-foundation` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-project-foundation/spec.md`

## Summary

Create the first runnable version of the Ngo Chicken web project as one responsive React/TypeScript
application. Establish public, admin and not-found route groups; Vietnamese design tokens and
shared UI states; typed environment validation; a safe Firebase/emulator/hosting foundation; and
repeatable static, component and browser checks. No authentication or restaurant business data is
implemented in this feature.

## Technical Context

**Language/Version**: TypeScript 5.x in strict mode; Node.js 22.12+ LTS

**Primary Dependencies**: React, Vite, React Router, Firebase Web SDK and Zod; no business-state
library or component framework in this slice

**Storage**: No persistent business storage; browser application config only; Firebase emulators are
configured but initial database/storage rules deny all access

**Testing**: TypeScript no-emit, ESLint, Vitest, React Testing Library and Playwright

**Target Platform**: Modern mobile/tablet/desktop browsers; static Firebase Hosting target

**Project Type**: Single responsive web application

**Performance Goals**: Public foundation route usable within 3 seconds in the agreed test environment;
route-level lazy loading; no unnecessary admin code in the initial customer route

**Constraints**: Vietnamese-first, usable from 360 px, keyboard-visible focus, no secret credentials in
the browser, safe route refresh, no login/QR/menu/cart/order implementation

**Scale/Scope**: Three route groups, two layout shells, shared UI-state components, one typed config
module, one Firebase adapter and baseline automated tests

## Constitution Check

*GATE: Passed before Phase 0 and re-checked after Phase 1 design.*

| Principle | Evidence in this plan | Result |
|-----------|-----------------------|--------|
| Web-first table-ordering scope | Creates one responsive web codebase and introduces no delivery/mobile functionality | PASS |
| UI/state/data separation | `app`, `core/config`, `core/firebase`, `core/ui` and feature presentation boundaries are explicit | PASS |
| Firebase source of truth | Establishes one Firebase adapter and deny-all rules without premature business data | PASS |
| Testable lifecycle | No order lifecycle exists yet; baseline route/config/error tests prepare later feature tests | PASS |
| Vietnamese accessible UX | Vietnamese strings, self-hosted font, responsive shells, semantic states and keyboard focus are required | PASS |

No constitution exception is needed.

## Project Structure

### Documentation (this feature)

```text
specs/002-project-foundation/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── foundation-contracts.md
├── checklists/
│   └── requirements.md
└── tasks.md                 # Created later by $speckit-tasks
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   ├── providers.tsx
│   └── routes/
│       ├── PublicLayout.tsx
│       ├── AdminLayout.tsx
│       └── NotFoundPage.tsx
├── core/
│   ├── config/
│   │   ├── env.ts
│   │   └── env.schema.ts
│   ├── firebase/
│   │   ├── client.ts
│   │   └── emulator.ts
│   ├── errors/
│   │   ├── AppErrorBoundary.tsx
│   │   └── error-messages.ts
│   ├── i18n/
│   │   └── vi.ts
│   ├── theme/
│   │   ├── global.css
│   │   ├── tokens.css
│   │   └── typography.css
│   └── ui/
│       ├── AppLoading.tsx
│       ├── AppEmpty.tsx
│       └── AppError.tsx
├── features/
│   └── foundation/
│       └── presentation/
│           └── pages/
└── main.tsx

public/
└── fonts/

tests/
├── unit/
├── component/
└── e2e/

database/
├── init/                    # Base database folder (populated in later DB features)
└── migration/               # Incremental DB additions: <NNN>-<YYYY-MM-DD>-<mo-ta>

.env.example
eslint.config.js
firebase.json
firestore.rules
storage.rules
tsconfig.json
vite.config.ts
vitest.config.ts
playwright.config.ts
```

**Structure Decision**: Use one root Vite application with feature-first growth. Foundation concerns
live in `app/` and `core/`; later business features are added under `features/` with their own domain,
data and presentation folders. Firebase access remains behind `core/firebase` and later repositories;
route components do not perform raw data operations.

## Phase 0: Research Outcome

[research.md](research.md) records the choices for the web stack, routing, design tokens, environment
validation, safe Firebase initialization, testing and Vietnamese strings. All unknowns are resolved.

## Phase 1: Design Outcome

- [data-model.md](data-model.md) defines non-persistent foundation configuration and route/UI-state
  models. No business collection is created.
- [contracts/foundation-contracts.md](contracts/foundation-contracts.md) defines routes, configuration,
  layout, shared states and quality commands.
- [quickstart.md](quickstart.md) defines local startup and foundation validation.

### Post-design Constitution Re-check

Detailed design still passes all principles. The feature does not expand business scope, create an
unprotected data path or mix UI with business repositories. The route and shared-state contracts make
later customer/admin features easier to isolate and test.
