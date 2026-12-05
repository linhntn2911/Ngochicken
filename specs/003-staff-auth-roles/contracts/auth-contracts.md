# Auth & Role Contracts

## Route Contract

| URL | Who can access | Behavior |
|-----|----------------|----------|
| `/staff/login` | Unauthenticated / non-admin | Renders Vietnamese admin login form; redirects to `/admin` if already `authenticated` admin |
| `/admin` & `/admin/*` | Active `admin` (`isActive === true`) | `RequireAdmin` shows `AppLoading` while `loading`, redirects to `/staff/login` if `unauthenticated`/`unauthorized`, renders `AdminLayout` + child page when `authenticated` |
| `/` & `/*` | Public (customers) | Always accessible without login |

## Repository Interface (`AuthRepository`)

```ts
export interface AuthRepository {
  subscribeAuthState(onChange: (state: AuthSessionState) => void): () => void;
  signInWithEmail(credentials: LoginCredentials): Promise<AdminProfile>;
  signOut(): Promise<void>;
}
```

## Error Contract

All authentication/authorization failures map to `FoundationError` with safe Vietnamese messages:

| Code | Trigger | User-facing message intent |
|------|---------|----------------------------|
| `AUTH_VALIDATION_ERROR` | Empty/invalid email or password | Prompt to enter valid email & password |
| `AUTH_INVALID_CREDENTIALS` | Wrong email/password or user not found | Uniform invalid email/password message (no enumeration) |
| `AUTH_ACCOUNT_DISABLED` | Profile `isActive === false` | Account is disabled; contact restaurant owner |
| `AUTH_NOT_ADMIN` | Missing profile or `role !== 'admin'` | Account lacks admin permission |
| `AUTH_NETWORK_ERROR` | Network failure or timeout | Temporary connection issue; retry |
| `AUTH_RATE_LIMITED` | Too many failed attempts | Ask to wait briefly and retry |

## Quality Command Contract

- `npm run verify`: `typecheck`, `lint`, `test` (unit + component), `build`
- `npm run test:rules`: Run Firestore Security Rules tests against local Firestore Emulator (`@firebase/rules-unit-testing`)
- `npm run test:e2e`: Browser E2E tests for login, logout, protected route redirect, and refresh
