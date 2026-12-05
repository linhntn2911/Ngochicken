# Research: Staff Authentication and Roles

## Decision 1: Firebase Email/Password Auth backed by `users/{uid}` profile

**Decision**: Authenticate admin staff using Firebase Auth Email/Password, and verify authorization
against `users/{uid}` in Cloud Firestore (`role === 'admin'` and `isActive === true`).

**Rationale**: Email/Password requires no SMS/OTP or third-party OAuth, fits a small restaurant
with one admin role, and storing `role` and `isActive` in Firestore allows immediate deactivation
without waiting for token expiry.

**Alternatives considered**:
- Firebase Custom Claims only: harder to inspect/update in simple emulator seeds and does not reflect
  deactivation until token refresh.
- Hardcoded email list in frontend code: insecure and violates Constitution III.

## Decision 2: Explicit `loading` hydration gate in `RequireAdmin`

**Decision**: `AuthContext` starts in `{ status: 'loading' }` until both `onAuthStateChanged` and
the `users/{uid}` profile check resolve. `RequireAdmin` renders `AppLoading` while `loading`,
redirects to `/staff/login` when `unauthenticated` or `unauthorized`, and only renders admin routes
when `{ status: 'authenticated', profile }`.

**Rationale**: Prevents any flash of protected admin UI on browser refresh (`SC-003`) while keeping
the public customer routes completely unaffected.

**Alternatives considered**:
- Optimistic rendering from `localStorage`: risks flashing admin UI for disabled or revoked accounts.

## Decision 3: Safe Vietnamese error mapping without account enumeration

**Decision**: Map all credential errors (`auth/invalid-credential`, `auth/user-not-found`,
`auth/wrong-password`, `auth/invalid-email`) to one uniform Vietnamese message (*"Email hoặc mật khẩu
không đúng."*). Map `auth/too-many-requests` and `auth/network-request-failed` to clear Vietnamese
retryable messages, and map disabled/non-admin profiles to *"Tài khoản này không có quyền quản trị
hoặc đã bị khóa."*

**Rationale**: Protects against account enumeration (`FR-006`) and satisfies Vietnamese UX (`SC-005`).

## Decision 4: Firestore Security Rules & `@firebase/rules-unit-testing`

**Decision**: Write `firestore.rules` with helper functions `isSignedIn()`, `isActiveAdmin()`, and
allow `users/{uid}` `get` only when `request.auth.uid == uid` and `resource.data.role == 'admin'`
and `resource.data.isActive == true` (or any signed-in user reading only their own doc if needed to
detect disabled state, while **denying** all client `create`, `update`, `delete` on `users/{uid}`).
Verify with `@firebase/rules-unit-testing` against the Firestore Emulator.

**Rationale**: Denying all client writes to `users/{uid}` guarantees no user can change their own
`role` or `isActive` (`FR-008`, `SC-004`). Admin account provisioning happens via trusted seed or
admin tooling, not client writes.
