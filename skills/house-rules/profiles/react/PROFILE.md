---
id: react
name: React + TypeScript
version: 0.1.0
source: published
extends: null
---

<!-- Detection, gate commands and installed config files are in SETUP.md. -->

# React + TypeScript

A client-side React app written in TypeScript, whatever the build tool (Vite, Bun, Rsbuild…). Next.js and other server frameworks have their own profiles.

React itself prescribes no folder structure: it accepts grouping by feature or by file type, asks to keep together files that change together, and to stay within three or four levels of folders ([React FAQ](https://legacy.reactjs.org/docs/faq-structure.html)). This profile mixes the two, as the FAQ allows for larger projects:
- **every component lives in `src/components/`**: generic ones in `ui/`, `form/`, `layout/`, domain ones in `<domain>/`. A component never has to move when a second feature needs it, and there is one place to look before writing a new one;
- **logic is grouped by feature** in `src/features/<feature>/` (api, hooks, state, types), with one-way imports checked by a linter, as in [bulletproof-react](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md).

It is a documented choice, not an official standard.

## Map
```
public/                     files never imported, or with a fixed name (robots.txt, favicon)
src/
  app/                      application layer
    routes/                 one file per route, composing components
    app.tsx                 root component
    provider.tsx            global providers
    router.tsx              router configuration
  assets/                   images and fonts used across the app
  components/
    ui/                     generic primitives (button, modal, table, badge)
    form/                   form controls (input, select, field)
    layout/                 app shell (sidebar, topbar, page layout)
    <domain>/               components of one domain (payments/PaymentsList.tsx), named like its feature
  config/                   global configuration, environment variables read once here
  features/
    <feature-name>/         logic of one feature; only the subfolders it needs
      api/                  requests and data hooks
      hooks/
      stores/
      types/
      utils/
  hooks/                    hooks shared by more than one feature
  lib/                      third-party libraries, preconfigured for the app
  stores/                   global state
  styles/                   global styles and design tokens (see Styling)
  testing/                  test utilities and mocks
  types/                    types shared by more than one feature
  utils/                    shared pure functions
```

| What | Where |
|---|---|
| Generic component (button, modal, table, badge) | `src/components/ui/` |
| Form control | `src/components/form/` |
| App shell piece | `src/components/layout/` |
| Component of one domain | `src/components/<domain>/` |
| Page / route | `src/app/routes/` |
| API call and data hook | `src/features/<feature>/api/`; in `src/lib/` only the configured client |
| Hook of one feature | `src/features/<feature>/hooks/`; used by several features: `src/hooks/` |
| Type of one feature | `src/features/<feature>/types/`; shared or exchanged with the backend: `src/types/` |
| Pure helper | `src/features/<feature>/utils/`, or `src/utils/` when shared |
| Environment variable | read once in `src/config/`, imported from there |
| Import from a parent folder | through the `@/` alias (`@/` = `src/`), never `../`. The alias is not part of React: it is set up in `tsconfig` and in the build tool (see Toolchains) |
| Design tokens, global styles | `src/styles/` |

- **RE-MAP-01** `review` — The application layer (routes, root component, providers, router) lives in `src/app/`.
- **RE-MAP-02** `review` — Every component lives in `src/components/`: generic in `ui/`, `form/` or `layout/`, domain components in `<domain>/`. No component inside `src/features/`.
- **RE-MAP-03** `review` — Logic of one feature (api, hooks, state, types, helpers) lives in `src/features/<feature-name>/`, in the subfolders above; create only those it needs. Logic used by more than one feature lives in the shared folders (`hooks/`, `lib/`, `stores/`, `types/`, `utils/`, `config/`).
- **RE-MAP-04** `review` — No more than four levels of folders under `src/`.
- **RE-MAP-05** `review` — Assets are imported from `src/`; `public/` only holds files that are never imported or need a fixed name.

## Naming
How components, hooks and state are written (RE-NAM-01, RE-NAM-02, RE-LAY-03, RE-LAY-04, RE-PAT-01, RE-PAT-02) is shared by every React framework: those rules are in the `react-core` add-on (`.house-rules/addons/react-core.md`).

- **RE-NAM-03** `review` — Folder and file names follow `## Choices` (RE-CHO-04, RE-CHO-05); a domain folder in `components/` has the same name as its feature.

## Layers
Imports go one way: shared → features → domain components → app.

| Layer | May import from | Must not import from |
|---|---|---|
| `src/app/` | everything | — |
| `src/components/<domain>/` | any component, shared, its own feature `src/features/<domain>/` | other features, `app/` |
| `src/features/<f>/` | its own folder, shared | other features, components, `app/` |
| `src/components/ui|form|layout/`, shared folders | shared, generic components | features, domain components, `app/` |

- **RE-LAY-01** `enforced` — Imports go one way: shared → features → domain components → app. Generic components and shared code never import from features, domain components or `app/`; features never import components or `app/`.
- **RE-LAY-02** `enforced` — A feature never imports from another feature, and a domain component takes logic only from its own feature. Domain components may use any other component (`PaymentsList` can render `UserCard`).
- **RE-LAY-05** `review` — Components do not call `fetch` or the HTTP client directly; they use their feature's `api/` hooks or functions.

## Patterns
- **RE-PAT-03** `enforced` — Imports from a parent folder use the `@/` alias (`@/features/billing/types/invoice`); relative imports only reach the same folder or below (`./Row`). The alias is what lets a linter see where an import points.
- **RE-PAT-04** `review` — A change to the router, `main.tsx` or `App.tsx` is checked in the running app (end-to-end tests or the browser): component tests render with their own router and stay green when the app's router is broken.

Feature API file:
```ts
// src/features/discussions/api/get-discussions.ts
import { api } from '@/lib/api-client';
import type { Discussion } from '@/features/discussions/types/discussion';

export function getDiscussions(page: number): Promise<Discussion[]> {
  return api.get('/discussions', { params: { page } });
}
```

Domain component using its feature and a component of another domain:
```tsx
// src/components/discussions/DiscussionsList.tsx
import { Table } from '@/components/ui/Table';
import { UserCard } from '@/components/users/UserCard';
import { useDiscussions } from '@/features/discussions/api/use-discussions';

export function DiscussionsList() {
  const discussions = useDiscussions();
  return <Table rows={discussions} renderAuthor={(d) => <UserCard name={d.author} />} />;
}
```

## Contracts
- **RE-CON-01** `review` — Types exchanged with the backend (request and response bodies) are defined once in `src/types/` (or generated there from the backend schema) and imported by the features; never redeclared inside a feature.

## Choices
Defaults for a new project. An existing project's choice, or the user profile, wins.

- **RE-CHO-01** `review` — Styling: CSS Modules by default; SCSS or Tailwind when the project uses them. Each option is described in `## Styling`.
- **RE-CHO-02** `review` — State: React only (`useState`, `useReducer`, context) by default; a state library (Redux Toolkit, Zustand…) only if the project already has it.
- **RE-CHO-03** `review` — Tests: none by default (no `test` gate in `SETUP.md`); if the project has a test runner, new code follows its existing tests.
- **RE-CHO-04** `review` — Folder names: kebab-case (`user-profile/`) by default.
- **RE-CHO-05** `review` — File names: named after their main export (`UserCard.tsx`, `useUser.ts`) by default, or kebab-case when the project already uses it (`user-card.tsx`).
- **RE-CHO-06** `review` — Linter: the one the project already has. A project with `eslint.config.*` uses ESLint with `files/eslint.config.js`; otherwise oxlint with `files/oxlint.config.ts` (the linter the current Vite template installs).

## Protected paths
- **RE-PRO-01** `review` — Tool configuration (`package.json` dependencies, lock files, `tsconfig*.json`, `eslint.config.*`, `.prettierrc`, the build tool config) changes only when the task asks for it.
- **RE-PRO-02** `review` — Generated code (for example API types generated from the backend schema) is never edited by hand; regenerate it.

## Gates
| Rules | Tool | Config | Mode |
|---|---|---|---|
| CORE-FORMAT-01 | `prettier --check` on changed files | files/.prettierrc | block |
| CORE-DONE-03 | `tsc --noEmit` with `noUnusedLocals`, `noUnusedParameters`, run on the root `tsconfig.json` (if it lists files) and on each project in its `references`, one command each (`SETUP.md`); never `tsc -b` (TS6310, `*.tsbuildinfo`); linter `no-unused-vars` | project `tsconfig*.json`; files/oxlint.config.ts or files/eslint.config.js | block |
| RE-LAY-01, RE-LAY-02 | oxlint `no-restricted-imports` per folder (one override per feature and per domain folder, built from `src/features/` and `src/components/`); ESLint `import/no-restricted-paths` (same zones, on the resolved file) | files/oxlint.config.ts; files/eslint.config.js | block |
| RE-PAT-03 | oxlint `no-restricted-imports` (`../*`, `../**`). Not available with ESLint: its `no-relative-parent-imports` rule also rejects `@/` imports, and `no-restricted-imports` would be wiped by per-folder overrides, so there it is a review item | files/oxlint.config.ts | block (oxlint) |

Two linters, one per project (RE-CHO-06):
- **oxlint** (default): works with TypeScript 7. Needs the Node `oxlint` package and Node 22.18+ or 24+ for the TypeScript config. `oxlint.config.ts` cannot sit next to a `.oxlintrc.json`: `init` shows the template's file and replaces it only with the user's OK (the shipped config already contains the template's rules).
- **ESLint**: for projects that already use it. typescript-eslint does not support TypeScript 7 (it stops with "typescript-eslint does not support TS 7.0"), and `eslint-plugin-import` does not accept ESLint 10: the config works with ESLint 9 and TypeScript up to 6.0.

Prettier and the linter do not overlap: with ESLint, `eslint-config-prettier` turns off the rules Prettier handles, and `eslint-plugin-prettier` is not used ([Prettier docs](https://prettier.io/docs/integrating-with-linters)). The build tool does not check types, so `tsc` is a separate gate. `files/.prettierrc` holds Prettier's defaults; a new project's template may use another style (the Vite template uses `semi: false`, `singleQuote: true`), so `init` formats the whole project once, in its own commit, before the first task (CORE-FORMAT-02). A project's own Prettier config always wins.

Dev dependencies for the checks: `prettier`, `typescript`, `@types/react` and `@types/react-dom`, plus
- oxlint: `oxlint`;
- ESLint: `eslint@9`, `@eslint/js@9`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-import`, `eslint-import-resolver-typescript`, `eslint-config-prettier`, `globals`.

## Review checklist
- RE-MAP-01 Routes, root component, providers and router are in `src/app/`.
- RE-MAP-02 Every component is in `src/components/` (generic in `ui/form/layout`, domain in `<domain>/`); none in `src/features/`.
- RE-MAP-03 Feature logic is in its feature folder; logic used by several features is in a shared folder.
- RE-MAP-04 No folder deeper than four levels under `src/`.
- RE-MAP-05 Assets are imported; `public/` only for unimported or fixed-name files.
- RE-NAM-03 Folder and file names follow the project's choice.
- RE-LAY-05 No direct HTTP call in a component.
- RE-PAT-04 Router or entry-file changes checked in the running app.
- RE-CON-01 Backend types come from `src/types/`, not redeclared.
- RE-CHO-01 Styling follows the project's option (see `## Styling`).
- RE-CHO-02 No new state library.
- RE-CHO-03 Tests follow the project's existing runner, if any.
- RE-CHO-04 Folder names follow the choice.
- RE-CHO-05 File names follow the choice.
- RE-CHO-06 The project's linter is used; no second linter added.
- RE-PRO-01 No tool configuration changed unasked.
- RE-PRO-02 No hand edits to generated code.

## Toolchains
What changes with the build tool. Everything else in this profile is the same.

| Tool | Detect | Entry and config | `@/` alias | Env exposed to the browser | Static files | Commands |
|---|---|---|---|---|---|---|
| Vite | `vite.config.*` | `index.html` → `src/main.tsx`; `vite.config.ts` | not built in: `paths: { "@/*": ["./src/*"] }` in `tsconfig.app.json` (for `tsc` and the editor) **and** in `vite.config.ts` either `resolve.alias: { '@': path.resolve(import.meta.dirname, 'src') }` or `resolve.tsconfigPaths: true` (default `false`) ([docs](https://vite.dev/config/shared-options)) | only `VITE_*`, read with `import.meta.env` ([docs](https://vite.dev/guide/env-and-mode)) | `public/`, served at `/` ([docs](https://vite.dev/guide/assets)) | `vite`, `vite build` |
| Bun | `bunfig.toml`, or an HTML file imported in `Bun.serve()` | the HTML file passed to `Bun.serve({ routes })`; `bunfig.toml` | `paths` in `tsconfig.json`, read by Bun for `bun run` and `bun build` ([docs](https://bun.com/docs/runtime/module-resolution)) | the pattern set in `[serve.static] env` of `bunfig.toml` (for example `PUBLIC_*`); only literal `process.env.NAME` is replaced, not `import.meta.env` ([docs](https://bun.com/docs/bundler/fullstack)) | — | `bun run <server file>`, `bun build` |

## Styling
What changes with the styling option (RE-CHO-01). Design tokens are defined once and every component uses them (CORE-UI-01, CORE-ONCE-01).

| Option | Detect | Component styles | Tokens and global styles | Setup |
|---|---|---|---|---|
| CSS Modules (default) | `*.module.css` files | `UserCard.module.css` next to `UserCard.tsx` | CSS custom properties in `src/styles/tokens.css`, imported once by the app | none: Vite supports `*.module.css` out of the box ([docs](https://vite.dev/guide/features)) |
| SCSS | `sass` or `sass-embedded` in `package.json` | `UserCard.module.scss` next to `UserCard.tsx` | partials in `src/styles/` (`_tokens.scss`, `_mixins.scss`), loaded with `@use`; never `@import`, deprecated and removed in Dart Sass 3 ([docs](https://sass-lang.com/documentation/at-rules/import/)) | install `sass-embedded` (or `sass`) |
| Tailwind | `tailwindcss` in `package.json` | utility classes in the component; no per-component style file | tokens in the `@theme` block of the main CSS file, next to `@import "tailwindcss"`; `:root` only for variables that must not generate utilities ([docs](https://tailwindcss.com/docs/theme)) | `tailwindcss` + `@tailwindcss/vite` plugin with Vite ([docs](https://tailwindcss.com/docs/installation/using-vite)) |
