# Aircraft Maintenance UI

An aircraft dashboard built with Next.js App Router, React, strict TypeScript, and Radix Themes.

## Getting started

Use Node.js 22.13.1 or newer and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Start the adjacent `aircraft-maintenance-api` backend separately following its README. The UI loads aircraft when its context provider mounts and displays all five response fields. Loading, empty, and failed requests have explicit messages.

## API configuration

The browser calls `GET /api/aircraft`. A Next.js rewrite forwards it to `GET /aircraft` on the backend, avoiding cross-origin browser requests. The default backend origin is `http://127.0.0.1:8000`.

To change it, copy `.env.example` to `.env.local` and set `API_BASE_URL`. Restart the development server after changes. Production rewrites are resolved at build time, so set this variable before running `npm run build` and rebuild when changing it.

`aircraft-maintenance-api.json` is the API contract, refreshed from the adjacent FastAPI application's generated OpenAPI schema. Aircraft fields are `tail_number`, `model_number`, `manufacturer`, `flight_hours`, and `created_at`. Metadata can be null; the table displays an em dash for missing metadata and preserves zero and fractional flight hours. Timestamps are displayed as returned ISO strings.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate Next.js route types and check TypeScript |
| `npm test` | Run the focused Vitest tests once |
| `npm run test:watch` | Run Vitest in watch mode |

## Structure and styling

The root layout wraps all page children in `AircraftProvider` inside the dark Radix Theme. Client components consume `{ aircraft, isLoading, error }` with `useAircraft()` rather than receiving data through props. Requests are cancelled on provider cleanup; there is no polling or automatic retry.

`src/app/global.css` defines the shared lighter slate background with a blurred gradient texture, dark slate surfaces, white text and accents, Radix token overrides, and responsive layout. Import Radix styles before the global stylesheet and use shared CSS variables for future components.

Tests cover the aircraft request's shape and response handling, HTTP failures, and home-page table contents using a mocked `useAircraft()` hook. Tests make no live API calls. No authentication or issue lifecycle controls are included yet.

## Adding aircraft

Use the + button beside Aircraft to expand the form. All four fields are required in the UI, including manufacturer and flight hours (which the API itself makes optional). Apply validates trimmed text, normalizes the tail number to uppercase, and sends flight hours as a finite, nonnegative JSON number. Blank or invalid fields shake and receive red outlines and messages; reduced-motion preferences disable the shake.

Successful creation adds the returned record to the shared table, resets and closes the form, and shows a bottom-right toast. Failures preserve the inputs and show an error toast. Submission controls are disabled while the request is pending; POST requests are never retried automatically.

## Creating issues

Select an aircraft and use the Issue + button at the bottom of its metadata card. The shared creation form opens immediately below it and requires title, description, estimated cost, estimated manhours, and severity. Severity is restricted to low, medium, or high using a dropdown. The selected tail number is included in the heading and request URL, never in the JSON body.

The UI posts to `/api/aircraft/{tailNumber}/issue`, rewritten to the backend. Successful creation closes and resets the form and shows a toast; failures preserve the draft and show a readable error. Switching aircraft closes and resets the draft. Selection changes and issue submission controls are disabled while an issue request is pending. Issues are listed in the selected aircraft’s metadata card; lifecycle controls are deferred.

## Aircraft issues table

After loading aircraft, `AircraftProvider` fetches `GET /api/aircraft/{tailNumber}/issue` for every aircraft, including newly added aircraft. `useAircraft()` exposes per-aircraft issue lists with independent loading and error states through `issuesByAircraft`. Selecting an aircraft reads its cached issues without another request. The metadata card displays every issue field: ID, tail number, title, description, severity, estimated cost, and estimated manhours.

Issue creation uses the provider’s `addIssue()` method so the returned issue appears immediately. Pending list requests merge newly created records by ID rather than overwriting them. Requests are cancelled when the provider unmounts; a failure for one aircraft does not block the others.

The aircraft table derives Status from the issue context: READY (green) when a successfully loaded list has no high-severity issues, or GROUNDED (red) when any issue has high severity. Pending and failed issue requests show Loading… or Unavailable instead of assuming readiness. Creating a high-severity issue updates the aircraft status immediately.
