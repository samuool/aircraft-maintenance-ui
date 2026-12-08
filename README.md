# Aircraft Maintenance UI

A front-end foundation for tracking aircraft assets and maintenance issues through creation, scheduling, completion, and cancellation.

Built with Next.js App Router, React, strict TypeScript, and Radix Themes. The initial home page contains a single welcome card; workflows and data will be added in later iterations.

## Getting started

Use Node.js 22 LTS or newer and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate Next.js route types and check TypeScript |

## Structure and styling

- `src/app/layout.tsx` provides metadata and the permanent dark Radix Theme.
- `src/app/page.tsx` renders the home-page welcome card.
- `src/app/global.css` defines the shared black background, slate surfaces, white text and accents, Radix token overrides, and responsive layout.

Import Radix styles before the global stylesheet so application theme overrides take precedence. Use shared CSS variables for future components rather than inline colors.

No backend, persistence, authentication, or testing framework is included.
