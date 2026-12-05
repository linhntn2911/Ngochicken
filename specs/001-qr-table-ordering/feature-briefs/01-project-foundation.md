# Feature Brief 01: Project Foundation

## Goal

Provide a runnable, responsive Vietnamese web shell shared by customer and admin areas.

## Actors

Customer, admin, developer.

## In Scope

- Web project initialization, environment configuration and application startup.
- Shared router with public, admin and not-found route groups.
- Shared design tokens, Vietnamese-capable typography and reusable loading/empty/error states.
- Firebase client connection and local emulator configuration without business collections yet.
- Responsive shell for phone, tablet and desktop.
- Baseline linting, type checks, unit tests and production build.

## Acceptance Outcomes

- The website starts locally and produces a production build.
- Public and admin placeholder routes render without overlap at target widths.
- Vietnamese text and font glyphs display correctly.
- Missing configuration produces a clear development error without exposing secrets.
- Automated baseline checks pass.

## Dependencies

None.

## Out of Scope

Authentication, business data, QR generation, menu, cart and orders.
