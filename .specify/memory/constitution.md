<!--
Sync Impact Report
- Version change: 1.0.0 → 2.0.0 (MAJOR: scope reduction for small restaurant)
- Reason: Small restaurant operation does not require a separate kitchen role or kitchen queue UI; admin handles all order management and preparation/completion transitions.
- Modified principles: I (Web-First, Table-Ordering Scope), II (Clear Separation of UI, State, and Data Access), IV (Testable Order Lifecycle and Realtime Consistency), V (Simple, Vietnamese, Accessible Experience); Product Scope.
- Scope impact: Removed `kitchen` role, `/kitchen` route/layout, and separate kitchen queue feature; consolidated full order lifecycle (`new` → `confirmed` → `preparing` → `ready` → `completed` / `rejected`) under `admin`.
- Migration needs: None (pre-implementation; update epic, roadmap, and `002-project-foundation` specs before generating tasks).
- Date: 2026-12-05
-->

# Ngo Chicken QR Ordering Web Constitution

## Core Principles

### I. Web-First, Table-Ordering Scope
The product MUST be a responsive web application for customers and administrators.
Customers MUST order at a physical table through a table-specific QR code. Delivery,
GPS, drivers, SMS/OTP, online payment, and separate Android/iOS applications are out of scope
unless this constitution is amended. This keeps the implementation aligned with the restaurant's
in-store workflow and avoids unnecessary operational cost.

### II. Clear Separation of UI, State, and Data Access
The frontend MUST keep presentation, state/business coordination, and Firebase data access
separate. Screens/components render UI and collect input; view models/services coordinate state
and validation; repositories perform Firestore/Auth/Storage operations. A screen MUST NOT embed
duplicated database queries or security decisions. This structure keeps customer and admin
flows testable and maintainable.

### III. Firebase as the Single Backend Source of Truth
Firestore MUST be the authoritative source for categories, menu items, tables, orders, order
status history, reviews, notifications, users, conversations, and messages. Client-only state
such as a temporary cart MAY be local, but a confirmed order MUST be written atomically with its
table identifier, items, total, status, and timestamps. Firebase Security Rules MUST enforce
access; hiding an admin route in the UI is not authorization.

### IV. Testable Order Lifecycle and Realtime Consistency
Every order MUST have an explicit lifecycle: new, confirmed, preparing, ready, completed, or
rejected. Admin actions MUST validate allowed transitions, persist the new status and
history, and update all realtime listeners consistently. Core flows MUST have tests for QR table
context, menu loading, order creation, status transitions, and review eligibility before release.

### V. Simple, Vietnamese, Accessible Experience
Customer and admin interfaces MUST use Vietnamese as the default language, readable
Vietnamese-capable typography, responsive layouts, and clear loading, empty, success, and error
states. Features MUST be kept minimal and understandable; new complexity requires a documented
user need and must not reintroduce excluded delivery, SMS, payment, or mobile-app functionality.

## Product Scope

The system consists of two web experiences served from the same deployed web application:

- Customer: scan a table QR code, browse categories and menu items, manage a cart, submit an
  in-store order, follow its status, view history, and review completed orders.
- Admin: authenticate securely, manage categories, menu items, availability, tables and QR codes,
  orders (confirming, rejecting, and advancing preparation/ready/completion states), notifications,
  and sales reports.

The deployment target is a Firebase-hosted web application using the default project subdomain
when a custom domain is not required. Images SHOULD be compressed and stored as manageable URLs;
the project MUST avoid unnecessary paid services.

## Development Workflow

Each feature MUST start with a written specification and acceptance criteria before implementation.
Use the Spec Kit sequence: constitution, specify, plan, tasks, implement, then converge. Changes
MUST preserve the defined product scope, update relevant tests and Firestore rules, and document
any schema or order-state changes. Before deployment, run static analysis, automated tests, a
responsive-browser check, and a manual end-to-end QR-to-completed-order check.

## Governance

This constitution is the highest-level project guidance and supersedes conflicting informal notes.
Amendments MUST state the reason, affected principles, scope impact, migration needs, and date.
Versioning follows semantic versioning: MAJOR for incompatible governance or scope changes, MINOR
for new principles or materially expanded requirements, and PATCH for clarifications or wording
only. Every implementation plan and review MUST verify compliance with this document, especially
scope exclusions, data-access separation, security rules, and the order lifecycle. The constitution
MUST be reviewed whenever a new actor, backend service, payment method, or order state is proposed.

**Version**: 2.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-05
