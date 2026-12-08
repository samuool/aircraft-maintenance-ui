## UI components and theme

- Use Radix UI components for application UI. Use the installed `@radix-ui/themes` components whenever an appropriate component exists; use Radix Primitives for additional accessible interactions when needed.
- Preserve Radix accessibility behavior, keyboard interactions, and focus indicators when composing or styling components.
- Adhere to the permanent dark theme: lighter slate page backgrounds with a subtle blurred CSS texture, dark slate dashboard surfaces, and white text and accents. Use red outlines and messages for invalid form fields.
- Treat `src/app/global.css` as the source of truth for the color palette and Radix theme token overrides. Use its shared CSS variables rather than hardcoded colors in components or inline styles.
- Keep theme changes centralized in `src/app/global.css` and preserve the root Radix Theme configuration and stylesheet import order in `src/app/layout.tsx`.
- Do not introduce another component library, a light theme, or additional accent colors beyond validation red unless the user explicitly requests them.

## API request formatting

- Use the OpenAPI specification in `aircraft-maintenance-api.json` as the source of truth when implementing or changing API requests. Read the relevant operation and referenced schemas before writing request code.
- Match the specification's HTTP methods, endpoint paths, path and query parameters, headers, content types, and request body schemas, including required fields, types, formats, and enum values.
- Follow any authentication requirements defined by the specification. Do not invent endpoints, request fields, or status values.
- If `aircraft-maintenance-api.json` is unavailable or does not define the required operation, ask for the specification or clarification before implementing that request.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
