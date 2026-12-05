# Tasks: Staff Authentication and Roles

**Input**: Design documents from `/specs/003-staff-auth-roles/`
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [auth-contracts.md](contracts/auth-contracts.md), [quickstart.md](quickstart.md)

**Tests**: Included as required by [spec.md](spec.md) (`FR-012`, `SC-001`–`SC-006`) and [auth-contracts.md](contracts/auth-contracts.md).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add security-rules testing tooling, initial emulator admin seed template, and Vietnamese auth strings.

- [X] T001 Add `@firebase/rules-unit-testing` devDependency and `"test:rules": "vitest run tests/rules"` script to `package.json` (and update `vitest.config.ts` if needed to separate unit/component from `tests/rules/`)
- [X] T002 [P] Create initial local emulator admin seed template (`AdminProfile.uid`, `AdminProfile.displayName`, `AdminProfile.email`, `AdminProfile.role`, `AdminProfile.isActive` per [data-model.md](data-model.md)) in `database/init/users.init.json`
- [X] T003 [P] Add Vietnamese login, logout, validation, and safe auth error messages (`AUTH_*` per [auth-contracts.md](contracts/auth-contracts.md)) to `src/core/i18n/vi.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core auth domain types, Zod validation, Firebase Auth/Firestore repository, and `AuthContext` hydration provider.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T004 [P] Define `AdminProfile` (`AdminProfile.uid`, `AdminProfile.displayName`, `AdminProfile.email`, `AdminProfile.role`, `AdminProfile.isActive`, `AdminProfile.createdAt`, `AdminProfile.updatedAt`), `LoginCredentials` (`LoginCredentials.email`, `LoginCredentials.password`), and `AuthSessionState` (`AuthSessionState.status` per [data-model.md](data-model.md)) in `src/features/auth/domain/admin-profile.ts` and `AuthRepository` interface in `src/features/auth/domain/auth-repository.ts`
- [X] T005 [P] Implement `loginCredentialsSchema`, Firestore `AdminProfile` mapper, and safe `FoundationError` auth error mapper in `src/features/auth/data/admin-profile-mapper.ts` (depends on T003, T004)
- [X] T006 Implement `FirebaseAuthRepository` (email/password sign-in, `users/{uid}` profile check, sign-out, `onAuthStateChanged` subscription) in `src/features/auth/data/firebase-auth-repository.ts` (depends on T005)
- [X] T007 Implement `AuthContext` + `useAuthSession` hook starting in `{ status: 'loading' }` in `src/features/auth/presentation/AuthContext.tsx` and `src/features/auth/presentation/useAuthSession.ts`, and wrap app in `src/app/providers.tsx` (depends on T006)

**Checkpoint**: Auth domain, repository, and session hydration provider are ready; user story work can begin.

---

## Phase 3: User Story 1 - Admin đăng nhập và đăng xuất an toàn (Priority: P1) 🎯 MVP

**Goal**: Provide a Vietnamese login screen at `/staff/login` for active `admin` staff with loading states, friendly credential errors, and logout from `AdminLayout`.

**Independent Test**: Render `/staff/login`, submit invalid credentials to verify uniform Vietnamese error without enumeration, submit valid active admin credentials to reach `/admin`, and click logout to return to `/staff/login`.

### Tests for User Story 1

- [X] T008 [P] [US1] Write unit tests for `loginCredentialsSchema`, `AdminProfile` mapping, and `AUTH_*` error mapping (no account enumeration) in `tests/unit/auth-mapper-and-validation.test.ts`
- [X] T009 [P] [US1] Write component tests for `AdminLoginPage` (validation, loading state, safe error display, disabled account rejection) in `tests/component/admin-login-page.test.tsx`

### Implementation for User Story 1

- [X] T010 [P] [US1] Implement `AdminLoginPage` and Ngô Chicken-styled form in `src/features/auth/presentation/pages/AdminLoginPage.tsx` and `src/features/auth/presentation/pages/AdminLoginPage.css`
- [X] T011 [P] [US1] Implement `RedirectIfAdmin` guard in `src/app/route-guards/RedirectIfAdmin.tsx` and register `/staff/login` route in `src/app/router.tsx`
- [X] T012 [US1] Add **Đăng xuất** action button to `src/app/routes/AdminLayout.tsx` calling `signOut()` and navigating to `/staff/login` (depends on T007)

**Checkpoint**: User Story 1 is independently testable (login, error handling, and logout work).

---

## Phase 4: User Story 2 - Bảo vệ khu vực quản trị khỏi truy cập trái phép (Priority: P1)

**Goal**: Enforce `RequireAdmin` route guards (no premature admin UI flash during `loading` on refresh) and Firestore Security Rules blocking unauthenticated, anonymous customer, and disabled accounts.

**Independent Test**: Open `/admin` while unauthenticated, as anonymous customer, and as disabled admin (all denied/redirected); refresh `/admin/tables` while authenticated (shows `AppLoading` then restores); run `test:rules` against Firestore Emulator.

### Tests for User Story 2

- [X] T013 [P] [US2] Write component tests for `RequireAdmin` verifying `AppLoading` during hydration (0% flash), redirect to `/staff/login` on `unauthenticated`/`unauthorized`, and rendering children on `authenticated` in `tests/component/require-admin-guard.test.tsx`
- [X] T014 [P] [US2] Write Firestore Security Rules tests for `users/{uid}` read isolation (active admin reads own doc; unauthenticated, anonymous, disabled, and other users denied) in `tests/rules/users-auth.rules.test.ts`

### Implementation for User Story 2

- [X] T015 [US2] Implement `RequireAdmin` guard in `src/app/route-guards/RequireAdmin.tsx` and wrap `/admin` and `/admin/*` routes in `src/app/router.tsx` (depends on T007)
- [X] T016 [US2] Update `firestore.rules` with `isSignedIn()`, `isActiveAdmin()`, and `users/{uid}` read-own-active-admin rule while keeping public customer routes unaffected

**Checkpoint**: User Stories 1 and 2 are complete — `/admin/*` and `users/{uid}` are protected at both UI and Firestore levels.

---

## Phase 5: User Story 3 - Bảo vệ tính toàn vẹn vai trò quản trị (Priority: P2)

**Goal**: Prevent any user from self-modifying `role` or `isActive` in `users/{uid}` and display the authenticated admin's name and role in `AdminLayout`.

**Independent Test**: Attempt client `create`, `update`, and `delete` on `users/{uid}` (including changing `role` or `isActive`) in `users-auth.rules.test.ts` and confirm all fail; verify `AdminLayout` displays the active admin's `displayName`.

### Tests for User Story 3

- [X] T017 [P] [US3] Extend `tests/rules/users-auth.rules.test.ts` to assert client `create`, `update` (`role`, `isActive`), and `delete` on `users/{uid}` are denied for both customers and admins

### Implementation for User Story 3

- [X] T018 [US3] Explicitly deny client `create`, `update`, and `delete` on `users/{uid}` in `firestore.rules`
- [X] T019 [US3] Display active admin `displayName` and `admin` role badge in `src/app/routes/AdminLayout.tsx` (depends on T007, T012)

**Checkpoint**: All three user stories are complete and role integrity is enforced.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Align existing foundation tests with protected `/admin` routes, add E2E auth smoke tests, and run full verification.

- [X] T020 [P] Update `tests/component/admin-layout.test.tsx` and `tests/e2e/area-routing.spec.ts` to cover `AuthContext` / `/staff/login` redirect when unauthenticated
- [X] T021 [P] Add Playwright E2E auth tests in `tests/e2e/admin-auth.spec.ts` covering login, reload hydration, logout, and public `/?table=ban-01` access without login
- [ ] T022 Run `npm run verify` and `firebase emulators:exec --only auth,firestore "npm run test:rules"` per [quickstart.md](quickstart.md)

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** → **Phase 3 (US1)** → **Phase 4 (US2)** → **Phase 5 (US3)** → **Phase 6 (Polish)**.
- Parallel opportunities:
  - Phase 1: `T002`, `T003` in parallel after `T001`.
  - Phase 2: `T004` first, then `T005`, then `T006`, then `T007`.
  - Phase 3: `T008`, `T009`, `T010`, `T011` in parallel.
  - Phase 4: `T013`, `T014` in parallel; `T015`, `T016` in parallel.
  - Phase 6: `T020`, `T021` in parallel before `T022`.

## Implementation Strategy

- **MVP**: Complete Phases 1–3 (`T001`–`T012`) for working admin login/logout, then immediately complete Phase 4 (`T013`–`T016`) so `/admin/*` and `users/{uid}` are secured before any CRUD feature (`03-table-qr-management`, `04-menu-catalog-management`) is added.

---

## Phase 7: Convergence

- [ ] T023 Execute Firestore rules suite (`firebase emulators:exec --only auth,firestore "npm run test:rules"`) and Playwright auth E2E (`npm run test:e2e`) to complete `T022` verification per FR-012 (partial)
