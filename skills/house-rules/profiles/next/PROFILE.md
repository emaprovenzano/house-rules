---
id: next
name: Next.js (App Router) + TypeScript
version: 0.1.0
source: published
extends: null
---

<!-- Detection, gate commands and installed config files are in SETUP.md. -->

# Next.js (App Router) + TypeScript

A Next.js 16 app on the App Router, written in TypeScript. How components, hooks and state are written is shared with every React framework and lives in the `react-core` add-on (`.house-rules/addons/react-core.md`); this profile holds where things go and what is specific to Next.js.

Next.js is "unopinionated about how you organize and colocate your project files" and documents three strategies ([project structure](https://nextjs.org/docs/app/getting-started/project-structure)). This profile takes the first one, **project files outside `app/`**: `src/app/` holds only routing files, and the rest of the code sits in the same folders as the `react` profile, so a React developer finds things in the same place. The docs installed with the project (`node_modules/next/dist/docs/`) match the project's Next.js version and win over this profile when an API changed.

## Map
```
public/                     static files served at / (robots.txt, favicon)
src/
  app/                      routing files only, and globals.css
    (marketing)/            route group: shares a layout, not part of the URL
    layout.tsx              root layout: <html>, <body>, fonts, metadata defaults
    page.tsx
    api/<name>/route.ts     route handlers, for callers outside the app
  components/
    ui/                     generic primitives (button, modal, table, badge)
    form/                   form controls
    layout/                 app shell (header, footer, sidebar)
    <domain>/               components of one domain, named like its feature
  config/                   environment variables read once (server and public apart)
  features/
    <feature-name>/
      queries.ts            server reads, import "server-only"
      actions.ts            Server Functions, "use server"
      hooks/                client hooks of the feature
      types/
  hooks/                    client hooks shared by more than one feature
  lib/                      configured clients (database, auth, fetch wrapper), server-only where they hold secrets
  styles/                   design tokens (see Styling)
  types/                    types shared by more than one feature, or exchanged with a backend
  utils/                    shared pure functions
```

| What | Where |
|---|---|
| Page, layout, loading, error, not-found | `src/app/<segment>/` (folder name = URL segment) |
| Endpoint called from outside the app (webhook, public API) | `src/app/api/<name>/route.ts` |
| Generic component / form control / shell piece | `src/components/ui/` · `form/` · `layout/` |
| Component of one domain | `src/components/<domain>/` |
| Data read on the server | `src/features/<feature>/queries.ts` |
| Mutation (form submit, button action) | `src/features/<feature>/actions.ts` |
| Configured client (database, auth) | `src/lib/` |
| Environment variable | read once in `src/config/`, imported from there |
| Type of one feature / shared or backend type | `src/features/<feature>/types/` · `src/types/` |
| Design tokens, global styles | `src/styles/`, `src/app/globals.css` |
| Import from a parent folder | through the `@/` alias (`@/*` = `src/*`, written by `create-next-app` in `tsconfig.json`) |

- **NX-MAP-01** `review` — `src/app/` holds only routing files (`page`, `layout`, `template`, `loading`, `error`, `not-found`, `route`, metadata files) and `globals.css`; components, data access and helpers live outside it.
- **NX-MAP-02** `review` — Every component lives in `src/components/`: generic in `ui/`, `form/` or `layout/`, domain components in `<domain>/`.
- **NX-MAP-03** `review` — Logic of one feature lives in `src/features/<feature-name>/`: server reads in `queries.ts`, mutations in `actions.ts`, client hooks in `hooks/`, types in `types/`. Logic used by more than one feature lives in the shared folders.
- **NX-MAP-04** `review` — Environment variables are read once in `src/config/`; a secret never has the `NEXT_PUBLIC_` prefix, which inlines its value in the browser bundle ([environment variables](https://nextjs.org/docs/app/guides/environment-variables)).

## Naming
- **NX-NAM-01** `review` — Route folders are named as their URL segment, lowercase with hyphens; dynamic segments in brackets (`[slug]`); route groups in parentheses (`(marketing)`).
- **NX-NAM-02** `review` — Folder and file names outside `app/` follow `## Choices` (NX-CHO-04, NX-CHO-05).

## Layers
Imports go one way: shared → features → domain components → app.

| Layer | May import from | Must not import from |
|---|---|---|
| `src/app/` | everything | — |
| `src/components/<domain>/` | any component, shared, its own feature | other features, `app/` |
| `src/features/<f>/` | its own folder, shared | other features, components, `app/` |
| `src/components/ui|form|layout/`, shared folders | shared, generic components | features, domain components, `app/` |

- **NX-LAY-01** `review` — Imports go one way: shared → features → domain components → app; a feature never imports another feature.
- **NX-LAY-02** `review` — Components are Server Components by default. `"use client"` goes at the top of the smallest component that needs state, effects, event handlers or browser APIs, never on a page or layout: "add `'use client'` at the top of the files that define your interactive components instead of marking large parts of your UI as Client Components" ([server and client components](https://nextjs.org/docs/app/getting-started/server-and-client-components)).
- **NX-LAY-03** `review` — Data is read in Server Components, through the feature's `queries.ts`; not fetched in a Client Component with `useEffect`.
- **NX-LAY-04** `review` — Mutations are Server Functions in the feature's `actions.ts`; `route.ts` only for callers outside the app. Every Server Function checks authentication and authorization itself: "Server Functions are reachable via direct POST requests, not just through your application's UI" ([mutating data](https://nextjs.org/docs/app/getting-started/mutating-data)).
- **NX-LAY-05** `review` — Modules that hold secrets or server-only access (`queries.ts`, database and auth clients) start with `import "server-only"`, so a Client Component importing them fails the build.

## Patterns
- **NX-PAT-01** `enforced` — Images with `next/image`, internal links with `next/link`, no hand-written `<head>`: the Next.js rules of `eslint-config-next` (`core-web-vitals`).
- **NX-PAT-02** `review` — SEO with the `metadata` export or `generateMetadata` in layouts and pages; fonts with `next/font`.
- **NX-PAT-03** `review` — A segment whose data is slow or can fail has its own `loading.tsx` or `error.tsx`.
- **NX-PAT-04** `review` — Props of pages and layouts use the generated `PageProps<'/route'>` and `LayoutProps<'/route'>` helpers.

Page reading data on the server and passing plain data to components:
```tsx
// src/app/products/page.tsx
import { getProducts } from "@/features/products/queries";
import { ProductCard } from "@/components/products/ProductCard";

export const metadata = { title: "Products" };

export default async function ProductsPage() {
  const products = await getProducts();
  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
```

Server Function with its own authorization check:
```ts
// src/features/cart/actions.ts
"use server";
import { auth } from "@/lib/auth";
import { addItem } from "@/features/cart/queries";

export async function addToCart(productId: string) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
  await addItem(session.user.id, productId);
}
```

## Contracts
- **NX-CON-01** `review` — Types exchanged with a backend are defined once in `src/types/` (or generated there from its schema) and imported by the features; never redeclared inside a feature.

## Choices
Defaults for a new project. An existing project's choice, or the user profile, wins.

- **NX-CHO-01** `review` — Styling: CSS Modules by default; SCSS or Tailwind when the project uses them. Each option is described in `## Styling`.
- **NX-CHO-02** `review` — Client state: React only by default; a state library only if the project already has it. Server data is not copied into client state.
- **NX-CHO-03** `review` — Tests: none by default (no `test` gate in `SETUP.md`); if the project has a test runner, new code follows its existing tests.
- **NX-CHO-04** `review` — Folder names: kebab-case by default.
- **NX-CHO-05** `review` — File names: components named after their export (`UserCard.tsx`), other files kebab-case or as the project already does.
- **NX-CHO-06** `review` — Data layer (ORM, fetch wrapper, auth library): the one the project has; none added unasked.

## Protected paths
- **NX-PRO-01** `review` — Tool configuration (`next.config.*`, `package.json` dependencies, lock files, `tsconfig.json`, `eslint.config.*`, `.prettierrc`, `postcss.config.*`) changes only when the task asks for it.
- **NX-PRO-02** `review` — Generated files are never edited: `.next/`, `next-env.d.ts`, and the block between `BEGIN:nextjs-agent-rules` and `END:nextjs-agent-rules` in `AGENTS.md`, which `next dev` writes back.

## Gates
| Rules | Tool | Config | Mode |
|---|---|---|---|
| CORE-FORMAT-01 | `prettier --check` on changed files | files/.prettierrc | block |
| CORE-DONE-03 | ESLint `@typescript-eslint/no-unused-vars` (`eslint-config-next/typescript`); `tsc --noEmit` after `next typegen` | files/eslint.config.mjs | block |
| NX-PAT-01 | ESLint `eslint-config-next/core-web-vitals` (`@next/next/no-img-element`, `no-html-link-for-pages`, `no-head-element`…) | files/eslint.config.mjs | block |

- `next lint` was removed in Next.js 16 ([ESLint](https://nextjs.org/docs/app/api-reference/config/eslint)): the gate runs ESLint directly. `files/eslint.config.mjs` is the config `create-next-app` writes; a project's own config wins.
- `eslint-config-next` sets `no-unused-vars`, `no-img-element` and `no-head-element` to `warn`; `files/eslint.config.mjs` raises them to `error` (when a project keeps a custom config, `init` reports any uncovered rule instead of forcing `--rule`).
- `core-web-vitals` includes `eslint-plugin-react-hooks`, which checks the enforced rules of the `react-core` add-on.
- `next typegen` writes the route types (`PageProps`, `LayoutProps`, typed links) before `tsc` runs ([TypeScript](https://nextjs.org/docs/app/api-reference/config/typescript)).

Dev dependencies: `prettier`, `eslint`, `eslint-config-next`, `typescript`, `@types/react`, `@types/node` (`create-next-app` installs all but Prettier).

## Review checklist
- NX-MAP-01 `src/app/` holds only routing files.
- NX-MAP-02 Every component is in `src/components/`.
- NX-MAP-03 Feature reads in `queries.ts`, mutations in `actions.ts`; shared logic in shared folders.
- NX-MAP-04 Env read in `src/config/`; no secret with `NEXT_PUBLIC_`.
- NX-NAM-01 Route folders named as their URL.
- NX-NAM-02 Names outside `app/` follow the choice.
- NX-LAY-01 Imports go one way; no feature imports another.
- NX-LAY-02 `"use client"` only on the smallest interactive component, not on pages or layouts.
- NX-LAY-03 No `useEffect` fetch for data a Server Component can read.
- NX-LAY-04 Every Server Function checks authentication and authorization.
- NX-LAY-05 Server-only modules import `server-only`.
- NX-PAT-02 Metadata through `metadata` / `generateMetadata`; fonts through `next/font`.
- NX-PAT-03 Slow or fallible segments have `loading` / `error`.
- NX-PAT-04 Pages and layouts use `PageProps` / `LayoutProps`.
- NX-CON-01 Backend types come from `src/types/`.
- NX-CHO-01 Styling follows the project's option (see `## Styling`).
- NX-CHO-02 No new state library; server data not copied into client state.
- NX-CHO-03 Tests follow the project's existing runner, if any.
- NX-CHO-04 Folder names follow the choice.
- NX-CHO-05 File names follow the choice.
- NX-CHO-06 No new data or auth library.
- NX-PRO-01 No tool configuration changed unasked.
- NX-PRO-02 No edits to generated files or to the Next.js block of `AGENTS.md`.

## Styling
What changes with the styling option (NX-CHO-01). Design tokens are defined once and every component uses them (CORE-UI-01, CORE-ONCE-01).

| Option | Detect | Component styles | Tokens and global styles | Setup |
|---|---|---|---|---|
| CSS Modules (default) | `*.module.css` files | `UserCard.module.css` next to `UserCard.tsx` | CSS custom properties in `src/styles/tokens.css` or `src/app/globals.css`, imported by the root layout | none: built in |
| SCSS | `sass` in `package.json` | `UserCard.module.scss` next to `UserCard.tsx` | partials in `src/styles/` (`_tokens.scss`), loaded with `@use` | `npm install -D sass` ([Sass](https://nextjs.org/docs/app/guides/sass)) |
| Tailwind | `tailwindcss` in `package.json` | utility classes in the component | `@import "tailwindcss"` and `@theme` in `src/app/globals.css` | `tailwindcss` + `@tailwindcss/postcss` in `postcss.config.mjs` ([CSS](https://nextjs.org/docs/app/getting-started/css)) |
