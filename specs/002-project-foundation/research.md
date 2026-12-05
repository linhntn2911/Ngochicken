# Research: Project Foundation

## Decision 1: React, TypeScript and Vite

**Decision**: Use React with strict TypeScript and Vite for one browser application.

**Rationale**: The product is web-only and needs reusable responsive UI for customer and admin
areas. TypeScript establishes contracts before business features arrive. Vite creates a
small static deployment and provides an official React TypeScript project template.

**Alternatives considered**:

- Flutter Web: familiar from the old project but unnecessary for a new web-only codebase.
- Next.js: adds server-rendering and server-runtime concepts not needed by the foundation.
- Plain JavaScript: fewer setup steps but weaker guarantees for shared route/config contracts.

## Decision 2: Node.js 22 LTS and npm

**Decision**: Standardize local and CI work on Node.js 22.12 or later within the Node 22 LTS line,
using npm and a committed lockfile.

**Rationale**: The current Vite generation requires a modern Node release. One package manager and a
lockfile make setup reproducible.

**Alternatives considered**:

- Node 20: supported in sufficiently recent patch versions but has a shorter remaining project life.
- pnpm/yarn: capable, but npm avoids an additional tool requirement for this student project.

## Decision 3: React Router with three route groups

**Decision**: Define public/customer, admin and catch-all route groups in one router. Route
modules are lazy-loaded. Admin contains safe placeholders until authentication is added in
Feature 02.

**Rationale**: One routing tree prevents duplicate applications while keeping the two experiences
separate. Lazy route modules protect the customer bundle from future admin/report code.

**Alternatives considered**:

- Separate builds: duplicates theme, config and deployment.
- Manual URL switching: weak not-found/error handling and difficult nested layouts.
- File-system routing framework: adds framework conventions not required by this static web app.

## Decision 4: CSS design tokens and CSS Modules

**Decision**: Use global CSS custom properties for color, spacing, typography, radius, shadow and
breakpoints, with CSS Modules for component styles. Self-host a Vietnamese-capable font and declare a
system-font fallback chain.

**Rationale**: This creates a small, inspectable design system without locking the project to a large
component framework. It supports responsive and accessible states from the start.

**Alternatives considered**:

- Utility CSS framework: productive but adds another syntax/config layer before UI patterns exist.
- Large UI library: fast initial screens but harder to tailor consistently to the Ngo Chicken style.
- Remote-only font: adds a runtime dependency and can delay Vietnamese text rendering.

## Decision 5: Validated environment configuration

**Decision**: Read environment values through one config module, validate them with a schema at
startup and expose only typed, public-safe values to the app. Provide `.env.example`; ignore local
environment files. Development and test may connect to local emulators through an explicit flag.

**Rationale**: Central validation prevents silent partial configuration and stops scattered environment
lookups. Firebase web configuration is public identification, but service-account credentials and CLI
tokens never belong in browser configuration.

**Alternatives considered**:

- Reading environment values throughout features: difficult to validate and test.
- Hard-coded project values: risks production/test mixing.
- Placing server credentials in web environment: rejected because browser bundles are public.

## Decision 6: Firebase foundation without business data

**Decision**: Install and initialize the browser Firebase client through one adapter and configure the
local emulator suite and hosting rewrite. Initial database and storage rules deny all access. No
collections, staff accounts or business reads/writes are introduced in this feature.

**Rationale**: Later features need a consistent connection and safe local environment, while this slice
must not accidentally open production data before role and ownership rules exist.

**Alternatives considered**:

- Delay all Firebase setup: would push environment and hosting risk into the authentication feature.
- Open test rules: convenient but unsafe and easy to deploy accidentally.
- Create sample business collections now: violates the feature boundary.

## Decision 7: Testing and quality gates

**Decision**: Use TypeScript no-emit checking, ESLint, Vitest, React Testing Library and Playwright.
Foundation tests cover config validation, route rendering, error states, keyboard focus and responsive
smoke checks at 360, 768 and 1280 pixel widths.

**Rationale**: Foundation failures affect every later feature. The selected layers catch type, component,
routing and real-browser problems without production data.

**Alternatives considered**:

- Manual checks only: not repeatable as features grow.
- Unit tests only: cannot verify routing refresh and responsive browser behavior.
- End-to-end tests only: slower feedback for config and component behavior.

## Decision 8: Vietnamese strings without a translation framework

**Decision**: Keep shared Vietnamese foundation strings in a typed central module. Do not install a
translation framework until a second supported language becomes a real requirement.

**Rationale**: The constitution requires Vietnamese by default, not multilingual support. Centralized
strings prevent mixed-language UI without premature complexity.

**Alternatives considered**:

- Full internationalization library now: no current second language or translation workflow.
- Inline strings in every component: makes later audits for English text difficult.

## Resolved Unknowns

All planning unknowns are resolved. This feature introduces no persistent business entity or order
state and does not require a paid backend service during local foundation development.
