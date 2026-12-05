# Tasks: Project Foundation

**Input**: Design documents from `/specs/002-project-foundation/`
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [foundation-contracts.md](contracts/foundation-contracts.md), [quickstart.md](quickstart.md)

**Tests**: Included where explicitly required by [spec.md](spec.md) (`FR-016`, `SC-002`, `SC-003`, `SC-006`, `SC-007`, `SC-008`) and [foundation-contracts.md](contracts/foundation-contracts.md) (Quality Command Contract).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`)
- Include exact file paths in descriptions

## Path Conventions

- Single root Vite + React + TypeScript application: `src/`, `public/`, `tests/` at repository root (`D:\ngochicken`).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the Node.js 22 LTS / TypeScript / Vite project structure, tooling, and quality command scripts.

- [X] T001 Initialize root `package.json` with React, React Router, Firebase Web SDK, Zod, TypeScript, Vite, ESLint, Vitest, React Testing Library, and Playwright dependencies, plus stable scripts (`dev`, `typecheck`, `lint`, `test`, `test:e2e`, `build`, `preview`, `verify`) per [foundation-contracts.md](contracts/foundation-contracts.md)
- [X] T002 [P] Create strict TypeScript configuration in `tsconfig.json` and Vite configuration with route-level chunking in `vite.config.ts`
- [X] T003 [P] Configure ESLint rules in `eslint.config.js` and test runners in `vitest.config.ts` and `playwright.config.ts`
- [X] T004 [P] Create `.env.example` with browser-safe `VITE_*` placeholders (`VITE_APP_ENV`, `VITE_USE_EMULATORS`, `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`) and update `.gitignore` to ignore `.env.local`, service-account files, and build/test artifacts
- [X] T005 [P] Create `index.html` with `lang="vi"` and Vietnamese document metadata, and create base folder structure under `src/app/`, `src/core/`, `src/features/foundation/`, `public/fonts/`, `tests/`, `database/init/`, and `database/migration/` (with `.gitkeep` and naming convention note `<NNN>-<YYYY-MM-DD>-<mo-ta>`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core Vietnamese theme, i18n strings, error types, shared UI states, and deny-all Firebase configuration required before any user story can be implemented.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T006 [P] Add self-hosted Vietnamese-capable font files in `public/fonts/` and define `@font-face` + fallback stack in `src/core/theme/typography.css`
- [X] T007 [P] Define CSS custom properties for `DesignTokens.color`, `DesignTokens.spacing`, `DesignTokens.typography`, `DesignTokens.radius`, `DesignTokens.shadow`, `DesignTokens.layout`, and `DesignTokens.motion` (respecting `prefers-reduced-motion`) per [data-model.md](data-model.md) in `src/core/theme/tokens.css` and base styles/focus rings in `src/core/theme/global.css`
- [X] T008 [P] Create Vietnamese UI string dictionary for routes, shared states, and safe error recovery in `src/core/i18n/vi.ts`
- [X] T009 [P] Define `FoundationError` type (`FoundationError.code`, `FoundationError.userMessage`, `FoundationError.retryable`, `FoundationError.correlationId`, `FoundationError.cause` per [data-model.md](data-model.md)) and safe message mapper in `src/core/errors/error-messages.ts`
- [X] T010 Define `SharedUiState` discriminated contract (`loading`, `empty`, `error`, `ready` per [data-model.md](data-model.md)) in `src/core/ui/ui-state.ts` and implement reusable `src/core/ui/AppLoading.tsx`, `src/core/ui/AppEmpty.tsx`, and `src/core/ui/AppError.tsx` (depends on T007, T008, T009)
- [X] T011 [P] Create deny-all security rules in `firestore.rules` and `storage.rules`, plus Hosting SPA rewrite and emulator ports in `firebase.json` per [foundation-contracts.md](contracts/foundation-contracts.md)

**Checkpoint**: Foundation core UI states, Vietnamese design tokens, error types, and deny-all Firebase config are ready; user story implementation can begin.

---

## Phase 3: User Story 1 - Mở website ổn định (Priority: P1) 🎯 MVP

**Goal**: Deliver a runnable, responsive Vietnamese web application with public and not-found route groups, semantic mobile-first layout (≥ 360 px), keyboard focus visibility, and safe direct-URL refresh.

**Independent Test**: Start the app locally and open `/` and an unknown URL at 360 px, 430 px, 768 px, and 1280 px widths; confirm Vietnamese content renders cleanly, direct reload works, and no primary control overlaps or overflows.

### Tests for User Story 1

- [X] T012 [P] [US1] Write component tests for `AppLoading`, `AppEmpty`, `AppError`, and `NotFoundPage` (Vietnamese copy, retry action, accessible busy/status attributes) in `tests/component/shared-ui-and-not-found.test.tsx`
- [X] T013 [P] [US1] Write Playwright smoke tests for `/`, unknown route `/*`, direct reload, Vietnamese `lang="vi"`, keyboard focus visibility, and 360/430/768/1280 px layout checks in `tests/e2e/public-foundation.spec.ts`

### Implementation for User Story 1

- [X] T014 [P] [US1] Implement mobile-first `PublicLayout` (`LayoutDefinition.id`, `LayoutDefinition.navigationLabel`, `LayoutDefinition.minSupportedWidth`, `LayoutDefinition.maxContentWidth`, `LayoutDefinition.landmarkStructure` per [data-model.md](data-model.md)) with skip-to-content link and no admin navigation in `src/app/routes/PublicLayout.tsx`
- [X] T015 [P] [US1] Implement Vietnamese public landing page (using shared UI states, no mock menu/order data) in `src/features/foundation/presentation/pages/PublicFoundationPage.tsx`
- [X] T016 [P] [US1] Implement Vietnamese not-found page with safe return-home link in `src/app/routes/NotFoundPage.tsx`
- [X] T017 [US1] Configure lazy-loaded `public` (`/`), and `notFound` (`*`) `RouteDefinition` entries (`RouteDefinition.id`, `RouteDefinition.path`, `RouteDefinition.layout`, `RouteDefinition.title`, `RouteDefinition.lazy`, `RouteDefinition.accessMode` per [data-model.md](data-model.md)) in `src/app/router.tsx` (depends on T014, T015, T016)
- [X] T018 [US1] Create `src/app/providers.tsx`, `src/app/App.tsx`, and `src/main.tsx` to mount the router and global Vietnamese theme

**Checkpoint**: User Story 1 is independently runnable and testable (`/` and `*` work across all target widths).

---

## Phase 4: User Story 2 - Truy cập đúng khu vực giao diện (Priority: P1)

**Goal**: Separate public customer routes from the responsive `/admin/*` placeholder area so future admin features plug into an isolated, lazy-loaded shell without leaking into the customer bundle.

**Independent Test**: Open and directly reload `/admin` and `/admin/test` at 768 px and 1280 px; confirm `AdminLayout` renders a safe Vietnamese placeholder with no business data or actions, and `/admin` code is lazy-loaded separately from `/`.

### Tests for User Story 2

- [X] T019 [P] [US2] Write component tests for `AdminLayout` and `AdminPlaceholderPage` verifying safe placeholder state and absence of mock business data in `tests/component/admin-layout.test.tsx`
- [X] T020 [P] [US2] Write Playwright tests for `/admin`, `/admin/orders` direct reload, and tablet/desktop (768/1280 px) layout boundaries in `tests/e2e/area-routing.spec.ts`

### Implementation for User Story 2

- [X] T021 [P] [US2] Implement responsive `AdminLayout` (`LayoutDefinition.id`, `LayoutDefinition.navigationLabel`, `LayoutDefinition.minSupportedWidth`, `LayoutDefinition.maxContentWidth`, `LayoutDefinition.landmarkStructure` per [data-model.md](data-model.md)) for tablet and desktop in `src/app/routes/AdminLayout.tsx`
- [X] T022 [P] [US2] Implement `AdminPlaceholderPage` rendering `AppEmpty` with safe Vietnamese placeholder copy and no management actions in `src/features/foundation/presentation/pages/AdminPlaceholderPage.tsx`
- [X] T023 [US2] Register lazy-loaded `admin` (`/admin/*`) `RouteDefinition` (`RouteDefinition.id`, `RouteDefinition.path`, `RouteDefinition.layout`, `RouteDefinition.title`, `RouteDefinition.lazy`, `RouteDefinition.accessMode` per [data-model.md](data-model.md)) in `src/app/router.tsx` (depends on T021, T022)

**Checkpoint**: Both public (`/`) and admin (`/admin/*`) route shells are independently isolated, lazy-loaded, and verified.

---

## Phase 5: User Story 3 - Nhận biết lỗi cấu hình (Priority: P2)

**Goal**: Validate required environment configuration with Zod before rendering, surface missing key names without leaking secret values, initialize Firebase safely (with emulator support in dev/test only), and isolate UI crashes via an error boundary.

**Independent Test**: Start with a missing `VITE_*` variable and confirm startup fails naming only the missing key; set `VITE_APP_ENV=production` with `VITE_USE_EMULATORS=true` and confirm build/verification fails; trigger a render error inside a route and confirm `AppErrorBoundary` renders a safe Vietnamese fallback.

### Tests for User Story 3

- [X] T024 [P] [US3] Write unit tests for `env.schema.ts` and `env.ts` (missing keys list names only, forbidden secret fields, production rejects `useEmulators=true` or localhost hosts) in `tests/unit/env-config.test.ts`
- [X] T025 [P] [US3] Write component tests for `AppErrorBoundary` verifying safe Vietnamese fallback in production and isolated route recovery in `tests/component/error-boundary.test.tsx`

### Implementation for User Story 3

- [X] T026 [P] [US3] Define Zod schema for `EnvironmentConfig` (`EnvironmentConfig.appEnv`, `EnvironmentConfig.useEmulators`, `EnvironmentConfig.firebaseApiKey`, `EnvironmentConfig.firebaseAuthDomain`, `EnvironmentConfig.firebaseProjectId`, `EnvironmentConfig.firebaseStorageBucket`, `EnvironmentConfig.firebaseMessagingSenderId`, `EnvironmentConfig.firebaseAppId` per [data-model.md](data-model.md)) rejecting forbidden secret keys and production emulator usage in `src/core/config/env.schema.ts`
- [X] T027 [US3] Implement immutable `parseEnvironmentConfig` and startup key-only error reporting in `src/core/config/env.ts` (depends on T026)
- [X] T028 [P] [US3] Implement idempotent Firebase client initialization in `src/core/firebase/client.ts` and dev/test-only emulator wiring in `src/core/firebase/emulator.ts` (depends on T027)
- [X] T029 [P] [US3] Implement `AppErrorBoundary` rendering `AppError` with dev-only console logging and production-safe Vietnamese UI in `src/core/errors/AppErrorBoundary.tsx`
- [X] T030 [US3] Wire startup config validation, `AppErrorBoundary` (global and route-level), and Firebase initialization into `src/main.tsx`, `src/app/providers.tsx`, and `src/app/router.tsx` (depends on T027, T028, T029)

**Checkpoint**: All three user stories are complete, configuration errors are caught safely, and Firebase/emulator boundaries are enforced.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final verification across accessibility, production build safety, and Firebase Hosting/Emulator gates.

- [X] T031 [P] Add Vite build-time guard in `vite.config.ts` ensuring production builds fail if `VITE_USE_EMULATORS=true` or localhost emulator endpoints are present
- [X] T032 [P] Verify keyboard navigation, visible focus, skip-to-content, 200% zoom, `prefers-reduced-motion`, and Vietnamese text rendering across all routes in `tests/e2e/accessibility.spec.ts`
- [ ] T033 Run full quality gate (`npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build`, `npm run verify`) and validate [quickstart.md](quickstart.md) scenarios including `firebase emulators:exec`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **Foundational (Phase 2)**: Depends on Setup (Phase 1) — **BLOCKS** all user stories.
- **User Stories (Phase 3–5)**: All depend on Foundational (Phase 2).
  - **US1 (P1)** → **US2 (P1)** → **US3 (P2)** sequentially, or US2/US3 layouts/config modules developed in parallel before wiring `src/app/router.tsx` and `src/main.tsx`.
- **Polish (Phase 6)**: Depends on completion of US1, US2, and US3.

### User Story Dependencies

- **User Story 1 (P1)**: Independent after Phase 2. Establishes `PublicLayout`, `NotFoundPage`, base `router.tsx`, `providers.tsx`, `App.tsx`, `main.tsx`.
- **User Story 2 (P1)**: Independent layouts/pages (`AdminLayout`, `AdminPlaceholderPage`); integrates into `src/app/router.tsx` after T017.
- **User Story 3 (P2)**: Independent config/Firebase/error-boundary modules (`env.schema.ts`, `env.ts`, `client.ts`, `emulator.ts`, `AppErrorBoundary.tsx`); wires into `src/main.tsx`, `src/app/providers.tsx`, `src/app/router.tsx` after T018 and T023.

### Parallel Opportunities

- **Phase 1**: `T002`, `T003`, `T004`, `T005` can run in parallel after `T001`.
- **Phase 2**: `T006`, `T007`, `T008`, `T009`, `T011` can run in parallel; `T010` follows `T007`–`T009`.
- **Phase 3 (US1)**: `T012`, `T013`, `T014`, `T015`, `T016` can run in parallel.
- **Phase 4 (US2)**: `T019`, `T020`, `T021`, `T022` can run in parallel.
- **Phase 5 (US3)**: `T024`, `T025`, `T026`, `T029` can run in parallel.

---

## Parallel Example: User Story 1

```text
# Launch User Story 1 tests and independent UI files together:
T012: tests/component/shared-ui-and-not-found.test.tsx
T013: tests/e2e/public-foundation.spec.ts
T014: src/app/routes/PublicLayout.tsx
T015: src/features/foundation/presentation/pages/PublicFoundationPage.tsx
T016: src/app/routes/NotFoundPage.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (`T001`–`T005`)
2. Complete Phase 2: Foundational (`T006`–`T011`)
3. Complete Phase 3: User Story 1 (`T012`–`T018`)
4. **STOP and VALIDATE**: Run `npm run typecheck`, `npm run lint`, `npm test`, and `tests/e2e/public-foundation.spec.ts` to verify the Vietnamese public shell works independently.

### Incremental Delivery

1. Setup + Foundational → Core theme, Vietnamese strings, shared UI states, and deny-all rules ready.
2. Add User Story 1 → Runnable Vietnamese public + 404 web shell.
3. Add User Story 2 → Lazy-loaded `/admin/*` responsive placeholder shell.
4. Add User Story 3 → Zod environment validation, safe Firebase/emulator adapter, and error boundaries.
5. Complete Phase 6 → Full `npm run verify` and `quickstart.md` validation before promoting `003-staff-auth-roles`.

---

## Phase 7: Convergence

- [ ] T034 Run browser E2E suite (`npm run test:e2e`) and Firebase emulator validation (`firebase emulators:exec --only auth,firestore,storage,hosting "npm run verify"`) to complete `T033` per FR-016 (partial)
- [ ] T035 Review and justify or relocate early 8-table floor plan and QR generator (`src/features/tables/`, `database/init/tables.init.json`, `/admin/tables` route, `?table=` badge in `src/app/routes/PublicLayout.tsx`) to Feature 03 (`03-table-qr-management`) per FR-020 (unrequested)
