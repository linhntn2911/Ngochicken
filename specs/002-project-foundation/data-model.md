# Data Model: Project Foundation

This feature creates no restaurant business collection. The following models are application
contracts used to initialize and render the web foundation.

## EnvironmentConfig

A validated, immutable configuration created before application rendering.

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| appEnv | enum | yes | `development`, `test`, or `production` |
| useEmulators | boolean | yes | must be false in production builds |
| firebaseApiKey | string | yes | non-empty public web configuration |
| firebaseAuthDomain | string | yes | valid host value |
| firebaseProjectId | string | yes | non-empty project identifier |
| firebaseStorageBucket | string | yes | non-empty bucket identifier |
| firebaseMessagingSenderId | string | yes | non-empty public identifier |
| firebaseAppId | string | yes | non-empty public application identifier |

**Rules**:

- Parsed once at startup and exposed as a read-only value.
- Validation errors list missing key names but never print values.
- Service-account keys, private keys and CLI tokens are forbidden fields.
- Production build verification fails when `useEmulators` is true or local emulator hosts are present.

## RouteDefinition

Defines one route group without embedding business behavior.

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| id | enum | yes | `public`, `admin`, or `notFound` |
| path | string | yes | unique path pattern |
| layout | enum | yes | matching layout identifier |
| title | string | yes | Vietnamese display title |
| lazy | boolean | yes | route module loads on demand |
| accessMode | enum | yes | `public` or `placeholderProtected` in this feature |

**Foundation routes**:

| id | path | layout | access mode |
|----|------|--------|-------------|
| public | `/` | public | public |
| admin | `/admin/*` | admin | placeholderProtected |
| notFound | `*` | public | public |

Authentication changes `placeholderProtected` into real role guards in Feature 02. Foundation pages
must not display business data.

## LayoutDefinition

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| id | enum | yes | public, admin |
| navigationLabel | string | yes | Vietnamese |
| minSupportedWidth | integer | yes | public 360; staff layouts tested at 768 and above |
| maxContentWidth | integer/null | yes | positive when present |
| landmarkStructure | list | yes | main and required navigation/header landmarks |

**Relationships**: One layout renders many route modules and shared UI states.

## SharedUiState

A discriminated UI state contract used by shared components.

| State | Required data | Behavior |
|-------|---------------|----------|
| loading | Vietnamese label | indicates progress without blocking assistive technology |
| empty | title, description, optional action | explains absence and next action |
| error | safe message, retryable flag, optional correlation id | never exposes raw stack/config values |
| ready | child content | renders page content |

## DesignTokens

A stable vocabulary for later features; values are represented as CSS custom properties.

| Group | Required tokens |
|-------|-----------------|
| color | brand, accent, surface, text, muted, success, warning, danger, focus |
| spacing | compact scale from extra-small through extra-large |
| typography | Vietnamese body/display font, sizes, weights, line heights |
| radius | small, medium, large and pill |
| shadow | low and elevated |
| layout | customer width, staff content width, responsive gutters |
| motion | short and standard durations respecting reduced-motion preference |

**Rules**:

- Components consume semantic token names rather than raw repeated values.
- Text/background combinations must meet accessible contrast targets.
- Focus token must remain visible on interactive controls.

## FoundationError

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| code | string | yes | stable non-sensitive identifier |
| userMessage | string | yes | Vietnamese and safe to display |
| retryable | boolean | yes | controls retry action |
| correlationId | string | no | optional support reference |
| cause | internal only | no | never rendered or serialized to customer UI |

## Persistence and State Transitions

- No foundation model is persisted as restaurant business data.
- `EnvironmentConfig` exists for the application lifetime and cannot be mutated.
- Route state follows browser navigation.
- Shared UI state may transition `loading → ready`, `loading → empty`, `loading → error`, and
  `error → loading` after retry.
- No order, table, menu, authentication or role state is introduced here.
