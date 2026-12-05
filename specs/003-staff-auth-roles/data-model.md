# Data Model: Staff Authentication and Roles

## Entity: AdminProfile (`users/{uid}`)

**Collection**: `users/{uid}` in Cloud Firestore (document ID equals Firebase Auth `uid`).

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| uid | string | yes | matches document id and Firebase Auth `uid` |
| displayName | string | yes | trimmed, 1–80 characters |
| email | string | yes | trimmed, normalized lowercase valid email |
| role | enum | yes | `'admin'` only (Constitution v2.0.0) |
| isActive | boolean | yes | `true` required to access `/admin/*` or admin data |
| createdAt | timestamp | yes | server-generated or seed timestamp |
| updatedAt | timestamp | yes | server-generated or seed timestamp |

**Access & Integrity Rules**:
- An authenticated user may read only their own `users/{uid}` document (`request.auth.uid == uid`).
- Anonymous customer identities, unauthenticated users, and other users cannot read `users/{uid}`.
- Client `create`, `update`, and `delete` on `users/{uid}` are **denied** in `firestore.rules` so no account can self-assign `role` or `isActive`.

## Model: LoginCredentials

Client-side input validated with Zod before calling Firebase Auth.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| email | string | yes | trimmed, valid email format, max 120 characters |
| password | string | yes | non-empty, min 6 characters, max 128 characters |

## Model: AuthSessionState

Discriminated union managed by `AuthContext` and consumed by route guards and `AdminLayout`.

| Status | Payload | Behavior |
|--------|---------|----------|
| `loading` | none | Initial hydration or active verification; `RequireAdmin` renders `AppLoading` |
| `unauthenticated` | optional `FoundationError` | No Firebase user; `RequireAdmin` redirects to `/staff/login` |
| `unauthorized` | `FoundationError` | Signed in but missing profile, `role !== 'admin'`, or `isActive !== true`; signs out or blocks `/admin/*` |
| `authenticated` | `profile: AdminProfile` | Active `admin`; permitted to render `/admin/*` |
