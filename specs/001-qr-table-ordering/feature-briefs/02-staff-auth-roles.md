# Feature Brief 02: Staff Authentication and Roles

## Goal

Allow only active admin staff to enter permitted admin web areas.

## Actors

Admin.

## In Scope

- Staff login, logout, loading state and friendly invalid-credential errors.
- Protected route behavior for unauthenticated and unauthorized users.
- Active staff profile with `admin` role.
- Admin access to admin routes and writes; anonymous/customer sessions denied.
- Security-rule and emulator tests for role isolation.

## Acceptance Outcomes

- Valid admin reaches the admin landing page after login.
- Unauthenticated, anonymous customer, and disabled accounts are denied.
- Refreshing a protected page restores the session without showing protected content early.
- Role changes cannot be performed by the account itself.

## Dependencies

Feature 01.

## Out of Scope

Customer registration, SMS/OTP, social login and a staff-account management screen.
