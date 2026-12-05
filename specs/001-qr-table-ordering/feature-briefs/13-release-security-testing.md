# Feature Brief 13: Release Security and Testing

## Goal

Prove the complete website is secure, responsive, correct and deployable before restaurant use.

## Actors

Developer/tester, admin, customer test user.

## In Scope

- Complete security rules and role/ownership test matrix.
- End-to-end QR, ordering, admin, tracking, review and report scenarios.
- Duplicate-order, concurrent-transition and manipulated-request tests.
- Responsive, keyboard and Vietnamese-content checks.
- Production build, indexes, storage restrictions, environment validation and hosting rewrite.
- Usage alerts, deployment checklist and rollback instructions.

## Acceptance Outcomes

- Static checks, unit, component, integration, rules and browser tests pass.
- No user can read or mutate data outside their role/ownership.
- Performance targets from the epic are met at expected scale.
- Production configuration contains no development endpoints or secret credentials.
- A deployed test environment passes QR-to-completed-order validation before release.

## Dependencies

Features 01-07 and 09-12 that are included in the selected release milestone.

## Out of Scope

New business functionality, native mobile packaging, paid domain purchase and unrelated refactoring.
