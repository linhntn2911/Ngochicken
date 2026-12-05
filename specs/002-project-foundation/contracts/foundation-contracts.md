# Foundation Contracts

## Route Contract

| URL | User-visible result | Direct reload result |
|-----|---------------------|----------------------|
| `/` | Vietnamese public foundation page | same page, no hosting 404 |
| `/admin` and `/admin/*` | safe admin placeholder shell | same shell, no business data |
| unmatched URL | Vietnamese not-found page with home action | not-found page rendered by app |

All route modules are lazy-loadable. A route-level failure renders the shared error state and does not
remove the global application shell. Feature 02 replaces staff placeholders with authentication and
role guards.

## Layout Contract

### Public layout

- Mobile-first from 360 px.
- Contains semantic header/main landmarks and a skip-to-content link.
- Does not include admin navigation.

### Admin layout

- Responsive at tablet and desktop widths.
- Contains a recognizable admin header/navigation placeholder.
- Contains no management action until the relevant feature is implemented.

## Configuration Contract

Required browser-safe variables:

```text
VITE_APP_ENV
VITE_USE_EMULATORS
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

Validation behavior:

- Missing/invalid required value stops development startup with key names only.
- Production verification rejects emulator mode and localhost service endpoints.
- `.env.example` contains placeholders, never real private credentials.
- `.env.local`, service-account files and CLI token files are ignored by version control.
- No component reads raw environment values outside the config module.

## Firebase Adapter Contract

The adapter initializes the browser client once and exports typed accessors for later repositories.
Foundation behavior:

- Development/test connects to configured local emulators only when explicitly enabled.
- Production never attempts emulator connection.
- Duplicate initialization during development reload returns the existing instance.
- No foundation screen reads or writes Firestore, Auth or Storage business data.
- Initial Firestore and Storage rules deny all client access.

## Shared UI State Contracts

### Loading

```text
Input: label, optional size
Output: visible Vietnamese progress text and accessible busy state
```

### Empty

```text
Input: title, description, optional action label/callback
Output: semantic empty state without fake/mock business records
```

### Error

```text
Input: safe message, retryable, optional retry action, optional correlation id
Output: Vietnamese recovery guidance; never a raw provider error or stack trace
```

### Error boundary

```text
Input: descendant render failure
Output: shared safe error screen; global app remains navigable where possible
Development: technical cause may be logged locally
Production: technical cause is not rendered
```

## Design and Accessibility Contract

- Root document language is Vietnamese.
- Typography covers all Vietnamese glyphs with a system fallback.
- Normal text and interactive states meet accepted contrast guidance.
- Every interactive control is reachable by keyboard and has visible focus.
- Reduced-motion preference disables non-essential animation.
- Shared states are usable at 200% browser zoom.
- Target smoke-test widths are 360, 430, 768 and 1280 px.

## Quality Command Contract

The implemented repository exposes these stable commands:

| Command | Responsibility |
|---------|----------------|
| `npm run dev` | start development web server |
| `npm run typecheck` | strict type checking without output |
| `npm run lint` | source quality checks |
| `npm test` | unit and component tests |
| `npm run test:e2e` | browser route/responsive/accessibility smoke tests |
| `npm run build` | production static build |
| `npm run preview` | serve the production build locally |
| `npm run verify` | typecheck, lint, tests and build as one gate |

Every command returns a non-zero exit code on failure and can run without production data.

## Hosting Contract

- Static assets are served directly.
- Unknown non-asset paths rewrite to `index.html` for client-side routing.
- Real missing assets remain 404 and are not rewritten to HTML.
- Security headers use safe defaults compatible with the selected Firebase services.
- Deployment output is the production build directory only.
