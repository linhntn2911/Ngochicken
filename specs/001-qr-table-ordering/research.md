# Research: Website QR Ordering at Table

## Decision 1: React + TypeScript + Vite for the web client

**Decision**: Build a single responsive React application with TypeScript and Vite, serving customer and
admin routes from one codebase.

**Rationale**: The product is web-only and needs reusable responsive interfaces across phone, tablet,
and desktop. TypeScript provides clear contracts for orders and status transitions. Vite provides a
small static production build and a fast development workflow without imposing server rendering that
the current scope does not need.

**Alternatives considered**:

- Flutter Web: familiar from the previous project, but produces a less web-native codebase and is not
  necessary for a project that explicitly excludes native mobile applications.
- Next.js: useful for server rendering and content-heavy public websites, but adds server/runtime
  complexity to an authenticated realtime application whose customer entry comes from QR links.
- Plain JavaScript: smaller initial setup, but weaker guarantees for money, order and role data.

## Decision 2: Firebase managed backend

**Decision**: Use Firebase Authentication, Cloud Firestore, Cloud Functions, Cloud Storage and
Firebase Hosting. Customer sessions use anonymous authentication; staff use email/password accounts.
Roles are stored in protected user profiles and checked again by backend functions and security rules.

**Rationale**: The system needs realtime updates, role-aware access, managed deployment and no VPS.
Anonymous authentication gives each guest session a stable identity without login, SMS or personal
information. Managed functions provide a trusted boundary for totals and order state transitions. Functions and managed image storage may require a billing-enabled Firebase project even when usage remains within no-cost quotas; enable budget alerts and verify current pricing before production.

**Alternatives considered**:

- Direct Firestore writes only: cheaper and simpler, but a browser cannot be trusted to calculate final
  prices or enforce all order transitions securely.
- Custom Node server and SQL database: offers full control but creates server maintenance and hosting
  work that is unnecessary at the expected scale.
- Local-only storage: cannot synchronize customer and admin screens.

## Decision 3: Trusted order commands with idempotency

**Decision**: Create orders and transition order status through callable backend commands. Each order
submission carries an idempotency key scoped to the anonymous customer identity. The backend reads
current table/menu data, calculates the total, creates the order and records the initial status in one
transaction.

**Rationale**: This prevents duplicate orders after retries, prevents price tampering and keeps order
history consistent. It directly supports the specification's security and correctness requirements.

**Alternatives considered**:

- Trusting totals sent by the browser: rejected because users can modify browser requests.
- Disabling the order button after one click: improves UX but does not protect against network retries.
- One Firestore write per cart item from the client: complicates atomicity and still needs trusted totals.

## Decision 4: Feature-first MVVM-style organization

**Decision**: Organize source by business feature. Within each feature, keep domain models and
repository contracts separate from Firebase data adapters and presentation components/hooks.
Presentation hooks act as view models and expose UI-ready state and actions.

**Rationale**: It satisfies the constitution's UI/state/data separation while staying natural for React.
Features can be tested and changed without embedding database operations in screens.

**Alternatives considered**:

- Global folders only for components/services/models: simple at first but spreads one feature across
  the entire repository as the project grows.
- Direct Firebase calls in pages: fastest prototype, but difficult to test and violates the constitution.
- Multiple independent web applications: creates duplicated authentication, design and deployment.

## Decision 5: State and validation strategy

**Decision**: Use repository-backed realtime subscriptions for server data, small presentation hooks
for screen state, and a lightweight client store for cart and table-session state. Validate command
payloads at both the form boundary and trusted backend boundary.

**Rationale**: Firestore already provides realtime streams, so a second general-purpose server cache
is unnecessary. Cart state must survive ordinary navigation but does not become an order until the
trusted command succeeds.

**Alternatives considered**:

- One large global store: increases coupling between customer and admin workflows.
- Storing draft carts in the database: unnecessary writes and more cleanup for the current scope.
- Form-only validation: does not protect backend data from modified requests.

## Decision 6: Testing strategy

**Decision**: Use unit/component tests for domain and UI behavior, emulator-backed integration tests
for authentication/data/rules/functions, and browser end-to-end tests for QR-to-order and admin
flows. Security rules are tested with authenticated, anonymous and unauthorized identities.

**Rationale**: The highest risks cross boundaries: roles, price calculation, retries and realtime status.
The local emulator makes those checks repeatable without modifying production data.

**Alternatives considered**:

- Manual testing only: cannot reliably protect status transitions or rules from regressions.
- Unit tests only: miss security-rule and multi-screen integration failures.
- Production database tests: risk real data and create nondeterministic results.

## Decision 7: Images and cost control

**Decision**: Store optimized menu images in managed object storage, enforce image type/size rules,
and generate responsive display sizes before upload or at the client. Keep a placeholder image for
failures. Add usage monitoring and budget alerts before production deployment.

**Rationale**: Admin must manage about 50 images without redeploying the website. At the expected
traffic, managed storage is operationally simpler than a separate image server. Compression protects
mobile loading performance.

**Alternatives considered**:

- Images committed with source code: free but requires a new deployment for every menu change.
- Arbitrary external URLs: difficult to validate and links may expire or block embedding.
- A separate image SaaS: adds another account and policy surface for a small catalog.

## Decision 8: UI and accessibility baseline

**Decision**: Use a responsive design-token system, semantic HTML, keyboard-accessible controls,
visible focus states and a self-hosted Vietnamese-capable font. Customer navigation is mobile-first;
admin layouts expand for tablets and desktops.

**Rationale**: The menu is mainly opened on phones, while staff may use larger screens. Self-hosting
the font avoids a third-party runtime dependency and guarantees Vietnamese glyph coverage.

**Alternatives considered**:

- Desktop-first admin reused for customers: poor QR-menu experience on phones.
- Canvas-style rendering: weak accessibility and unnecessary for a website.
- Remote font dependency only: can delay text display and fail on restricted networks.

## Resolved Unknowns

All technical unknowns required for planning are resolved. No `NEEDS CLARIFICATION` markers remain.

