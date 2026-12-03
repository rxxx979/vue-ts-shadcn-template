<h1 align="center">Vue Shadcn Admin Template</h1>

<p align="center">
  A focused Vue admin starter with runtime theming,<br />
  a collapsible app shell and a command palette.
</p>

<p align="center">
  English · <a href="./README_ZH-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg" /></a>
  <img alt="Vue 3" src="https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white" />
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="shadcn-vue" src="https://img.shields.io/badge/shadcn--vue-reka--nova-000000" />
</p>

<p align="center">
  <img src="./docs/preview.png" alt="Vue Shadcn Admin Template preview" width="100%" />
</p>

## Branches

| Branch     | Purpose                                                       |
| ---------- | ------------------------------------------------------------- |
| `main`     | Minimal starter: app shell + Home                             |
| `showcase` | Demo branch: extra pages and examples built on the same shell |

Use `main` when starting a new app. Browse `showcase` for demonstration pages.

## What is included

- **Runtime theming** — light/dark/system, nine presets, custom primary, surface and accent colors
- **Layout controls** — sidebar side, variant, collapse mode, width, header style and content width
- **No theme flash** — a pre-paint bootstrap script applies persisted theme settings before Vue mounts
- **Command palette** — search pages and actions with `⌘K`
- **Appearance panel** — typography, radius, border strength, motion and layout, with config import/export
- **Responsive shell** — collapsible sidebar, sticky header, inset content and footer
- **KeepAlive support** — opt in per route to preserve page state
- **Error boundaries** — page and application fallbacks instead of a blank screen
- **Validated environment** — app name and API base URI are checked at startup
- **Full component set** — 68 shadcn-vue components ready to use
- **Strict tooling** — type-aware Oxlint, Oxfmt, Husky and lint-staged

## Tech Stack

| Area      | Choice                                       |
| --------- | -------------------------------------------- |
| Framework | Vue 3.5 `<script setup>`, TypeScript 6       |
| Build     | Vite 8                                       |
| Styling   | Tailwind CSS 4, `tw-animate-css`             |
| UI        | shadcn-vue (`reka-nova`), Reka UI primitives |
| Routing   | Vue Router 5                                 |
| State     | Pinia 4 with `pinia-plugin-persistedstate`   |
| Utilities | VueUse, Zod                                  |
| Quality   | Oxlint, Oxfmt, Husky, lint-staged            |

## Requirements

- Node.js `^20.19.0 || >=22.12.0`
- pnpm 12+

## Quick Start

```bash
git clone git@github.com:rxxx979/vue-ts-shadcn-template.git
cd vue-ts-shadcn-template

pnpm install
cp .env.example .env
pnpm dev
```

Open <http://localhost:5173>.

## Use This Template

```bash
npx tiged rxxx979/vue-ts-shadcn-template my-app
cd my-app
git init
cp .env.example .env
pnpm install
pnpm dev
```

`tiged` copies files without Git history, so initialize a new repository yourself.

If you run `pnpm install` before `git init`, the Husky prepare step is skipped. After `git init`, run:

```bash
pnpm prepare
```

## Environment Variables

Copy the example file:

```bash
cp .env.example .env
```

| Variable            | Default        | Description                        |
| ------------------- | -------------- | ---------------------------------- |
| `VITE_APP_NAME`     | `Shadcn Admin` | Default application name           |
| `VITE_API_BASE_URI` | `/api`         | Base URI used by the request layer |

`.env` is ignored by Git. The template ships with `.env.example` only.

Environment values are validated at startup with Zod. Application name, theme and layout can also be changed at runtime from the appearance panel; settings are persisted in `localStorage`.

## Pages

The template ships with the shell and a single page:

```text
/    Home
```

Add routes in `src/router/routes.ts` and place screens in `src/pages/`. Route `meta` drives the sidebar menu and breadcrumbs:

```ts
{
  path: "list",
  name: "ListPage",
  component: () => import("@/pages/ListPage.vue"),
  meta: { title: "List", breadcrumb: "List", keepAlive: true },
}
```

## Scripts

| Command            | Description                         |
| ------------------ | ----------------------------------- |
| `pnpm dev`         | Start the development server        |
| `pnpm build`       | Type-check and build for production |
| `pnpm preview`     | Preview the production build        |
| `pnpm lint`        | Run Oxlint                          |
| `pnpm lint:fix`    | Run Oxlint with automatic fixes     |
| `pnpm fmt`         | Format with Oxfmt                   |
| `pnpm fmt:check`   | Check formatting                    |
| `pnpm lint:staged` | Run lint-staged manually            |

## Project Structure

```text
src/
├── App.vue
├── main.ts
├── router/
│   ├── routes.ts
│   ├── index.ts
│   └── navigation.ts
├── pages/
│   ├── Home.vue
│   └── NotFound.vue
├── components/
│   ├── layout/
│   ├── theme/
│   ├── ui/
│   └── ErrorBoundary.vue
├── composables/
├── lib/
├── stores/
└── styles/
```

- `pages/` — route-level screens
- `components/layout/` — application shell, sidebar, header, footer, command palette
- `components/theme/` — theme menu, appearance sheet and panel
- `components/ui/` — shadcn-vue registry components (keep them close to upstream)
- `lib/` — request, theme model, environment and storage helpers
- `stores/` — persisted Pinia stores for theme, layout and app settings
- `router/routes.ts` — route table and page metadata

## Theme System

Theme, layout and app settings are split into three persisted Pinia stores:

- `stores/theme.ts` — mode, preset, colors, typography, radius, motion
- `stores/layout.ts` — sidebar side/variant/width, header style, content width, background pattern
- `stores/app.ts` — application name, tagline and UI visibility

The appearance panel writes to these stores and updates CSS variables in real time. Persistence is handled by `pinia-plugin-persistedstate` with a versioned serializer, plus cross-tab synchronisation.

The small synchronous script in `index.html` reads the persisted theme before the first paint, preventing a flash of the wrong theme on reload.

## KeepAlive

Pages opt in by setting `meta.keepAlive: true`. Caching is matched by component name, so the route `name` must equal the page component name (usually the file name). Refresh stale data with `onActivated` inside the page.

## Request Layer

`src/lib/request.ts` provides a typed fetch wrapper:

```ts
import { request } from "@/lib/request";

const projects = await request<Project[]>("/projects", {
  query: { page: 1, pageSize: 20 },
});
```

It handles the base URI, query serialisation, JSON bodies, `Result` unwrapping and `ApiError`.

## Error Handling

- `components/ErrorBoundary.vue` catches render errors and offers a reset key for navigation
- `components/layout/PageError.vue` keeps the layout shell and offers a retry
- `components/layout/RootError.vue` covers application-level failures
- `app.config.errorHandler` and `router.onError` log failures outside the component tree
- environment variables are validated before the app renders

## Git Hooks

- `.husky/pre-commit` runs `pnpm exec lint-staged`
- Staged JS/TS/Vue files: `oxlint --fix` + `oxfmt --write`
- Staged JSON/CSS/Markdown: `oxfmt --write`

Without a Git repository the `prepare` script skips Husky installation. Run `pnpm prepare` after `git init`.

## Contributing

Issues and pull requests are welcome.

Before opening a PR, please run:

```bash
pnpm lint
pnpm build
```

Keep changes focused and match the existing visual language.

## License

[MIT](./LICENSE) © 2026 [rxxx979](https://github.com/rxxx979)

## Acknowledgements

Built with [Vue](https://vuejs.org), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com), [shadcn-vue](https://www.shadcn-vue.com), [Reka UI](https://reka-ui.com), [Pinia](https://pinia.vuejs.org), [VueUse](https://vueuse.org) and [Geist](https://vercel.com/font).
