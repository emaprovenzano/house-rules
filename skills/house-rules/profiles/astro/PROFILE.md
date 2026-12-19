---
id: astro
name: Astro + TypeScript
version: 0.1.0
source: published
extends: null
---

<!-- Detection, gate commands and installed config files are in SETUP.md. -->

# Astro + TypeScript

A content site or landing page built with Astro, written in TypeScript, static by default. Framework components (React, Vue…) are islands: used only where the page needs interactivity.

Astro reserves one folder, `src/pages/`; every other folder below is a convention, as the docs say ("Feel free to organize your components however you like", [project structure](https://docs.astro.build/en/basics/project-structure/)). This profile picks one layout for a landing page or content site: page blocks are components, repeated content is a collection, and `<head>` lives in one layout.

## Map
```
public/                     files served as they are: favicon, robots.txt, fixed-URL files (never optimised)
src/
  assets/                   images and fonts imported by components (optimised by astro:assets)
  components/
    ui/                     generic pieces (Button, Card, Icon, Badge)
    sections/               page blocks (Hero, Features, Pricing, Faq, Cta), one per file
    islands/                framework components that run in the browser, only if the project has an integration
  content/                  content entries (Markdown, JSON, YAML) of the collections
  content.config.ts         collections and their schemas
  layouts/                  page shells: BaseLayout with <head>, metadata and the global styles
  lib/                      site constants (site.ts), data helpers, pure functions
  pages/                    routes, reserved by Astro (index.astro, [slug].astro, 404.astro)
  styles/                   global styles and design tokens (see Styling)
```

| What | Where |
|---|---|
| Route / page | `src/pages/` (file name = URL) |
| Page block (hero, features, pricing, FAQ) | `src/components/sections/` |
| Generic component | `src/components/ui/` |
| Interactive framework component | `src/components/islands/` |
| Page shell, `<head>`, metadata | `src/layouts/` |
| Repeated content (features, testimonials, FAQ, posts) | a collection: entries in `src/content/<collection>/`, schema in `src/content.config.ts` |
| Image used by a component | `src/assets/`, shown with `<Image>` or `<Picture>` |
| Favicon, robots.txt, files with a fixed URL | `public/` |
| Site name, URL, navigation, social links | `src/lib/site.ts` |
| Design tokens, global styles | `src/styles/` |
| Import from a parent folder | through the `@/` alias when the project has it (`@/` = `src/`, set in `tsconfig.json` `paths`, [docs](https://docs.astro.build/en/guides/typescript/)); otherwise relative paths. Setup does not add the alias. SCSS `@use` always takes relative paths (the alias does not reach Sass) |

- **AS-MAP-01** `review` — Routes live only in `src/pages/`. A page composes a layout and sections; long markup and styles go in components.
- **AS-MAP-02** `review` — Every component lives in `src/components/`: generic in `ui/`, page blocks in `sections/`, interactive framework components in `islands/`.
- **AS-MAP-03** `review` — Content with the same shape in more than one place (features, testimonials, FAQ items, posts) is a collection with a schema, not markup repeated in a page. The docs suggest build-time collections "whenever possible" for content that shares a structure ([collections](https://docs.astro.build/en/guides/content-collections/)).
- **AS-MAP-04** `review` — Images are imported from `src/assets/` and shown with `<Image>` or `<Picture>`, which optimise them and set their size; `public/` only for files served as they are ([images](https://docs.astro.build/en/guides/images/)).
- **AS-MAP-05** `review` — Site-wide constants (name, URL, navigation, social links) are defined once in `src/lib/site.ts` and imported.

## Naming
- **AS-NAM-01** `review` — Components and layouts have capitalised names after what they show (`Hero.astro`, `PricingTable.astro`, `BaseLayout.astro`), one component per file.
- **AS-NAM-02** `review` — Page files are named as their URL, lowercase with hyphens (`about-us.astro`); route parameters in brackets (`[slug].astro`).
- **AS-NAM-03** `review` — Folder names follow `## Choices` (AS-CHO-04).

## Layers
Imports go one way: `lib/` and `content` → components → layouts → pages.

| Layer | May import from | Must not import from |
|---|---|---|
| `src/pages/` | everything | — |
| `src/layouts/` | components, `lib/`, `styles/` | pages |
| `src/components/sections/` | `ui/`, `islands/`, `lib/`, collections | pages, layouts |
| `src/components/ui/` | other `ui/`, `lib/` | sections, islands, pages, layouts |
| `src/components/islands/` | other islands, `lib/` | any `.astro` file |
| `src/lib/` | other `lib/` | components, layouts, pages |

- **AS-LAY-01** `review` — Components are `.astro` by default. A framework component only for UI that changes in the browser, with the latest client directive that works (`client:visible` or `client:idle` before `client:load`); framework components without a directive render as static HTML and ship no JavaScript ([framework components](https://docs.astro.build/en/guides/framework-components/)).
- **AS-LAY-02** `review` — Props passed to a hydrated component are serializable (no functions). `.astro` components are never imported in a framework component; static content reaches it as children (slots).
- **AS-LAY-03** `review` — Data is read in the component frontmatter or in `src/lib/` at build time, not fetched by a browser script, unless it must be live.
- **AS-LAY-04** `review` — `<head>` metadata (title, description, canonical URL, Open Graph) is set in one place, the base layout, from its props; every page passes its title and description.

## Patterns
- **AS-PAT-01** `review` — Styles are scoped in the component's `<style>`; global CSS only in `src/styles/`, imported once by the base layout; `is:global` or `:global()` only for markup the component does not render (Markdown output); an `<Image>`, `<Picture>` or imported SVG written in the template gets the scope, so it is styled with a class (`<Image class="photo" …>`). The docs: "Scoped styles should be used as often as possible" ([styling](https://docs.astro.build/en/guides/styling/)).
- **AS-PAT-02** `review` — Conditional classes use `class:list`, not string concatenation.
- **AS-PAT-03** `review` — Every image has `alt` (`alt=""` when decorative); a page has one `<h1>` and sections use `<h2>` and below in order.
- **AS-PAT-04** `review` — Props of every component are typed with an `interface Props` in the frontmatter.

Page composed of a layout and sections:
```astro
---
// src/pages/index.astro
import BaseLayout from "@/layouts/BaseLayout.astro";
import Hero from "@/components/sections/Hero.astro";
import Features from "@/components/sections/Features.astro";
import { getCollection } from "astro:content";

const features = await getCollection("features");
---

<BaseLayout title="Home" description="What the product does, in one sentence.">
  <Hero />
  <Features items={features} />
</BaseLayout>
```

## Contracts
- **AS-CON-01** `review` — Collection entries are typed by their schema in `src/content.config.ts` (Zod from `astro/zod`); components take `CollectionEntry<"name">` or the schema's type, never a redeclared copy.

## Choices
Defaults for a new project. An existing project's choice, or the user profile, wins.

- **AS-CHO-01** `review` — Styling: scoped `<style>` with plain CSS by default; SCSS or Tailwind when the project uses them. Each option is described in `## Styling`.
- **AS-CHO-02** `review` — UI framework: none by default; React (or another) only when the project already has the integration.
- **AS-CHO-03** `review` — Tests: none by default (no `test` gate in `SETUP.md`); if the project has a test runner, new code follows its existing tests.
- **AS-CHO-04** `review` — Folder names: kebab-case by default.
- **AS-CHO-05** `review` — Output: static by default; a server adapter only if the project already has one.

## Protected paths
- **AS-PRO-01** `review` — Tool configuration (`astro.config.*`, `package.json` dependencies, lock files, `tsconfig.json`, `eslint.config.*`, `.prettierrc`) changes only when the task asks for it.
- **AS-PRO-02** `review` — Generated folders (`.astro/`, `dist/`) are never edited.

## Gates
| Rules | Tool | Config | Mode |
|---|---|---|---|
| CORE-FORMAT-01 | `prettier --check` with `prettier-plugin-astro` on changed files | files/.prettierrc | block |
| CORE-DONE-03 | ESLint `no-unused-vars` (typescript-eslint) on `.astro`, `.ts`, `.tsx`; `astro check` for type errors | files/eslint.config.js | block |

- oxlint does not read `.astro` files, so this profile uses ESLint with `eslint-plugin-astro` (community plugin; its 3.x needs ESLint 10 and Node 22.22.3+ or 24.16+).
- `astro check` needs `@astrojs/check` and `typescript`; it type-checks `.astro` and `.ts` files and blocks only on errors (`--minimumSeverity error`).
- With the `css` or `scss` add-on, Stylelint also lints `<style>` blocks inside `.astro` files via `postcss-html` (configured in `SETUP.md`).
- With React islands, `eslint.config.js` applies `eslint-plugin-react-hooks` if it is installed (react-core add-on).

Dev dependencies: `prettier`, `prettier-plugin-astro`, `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-astro`, `@astrojs/check`, `typescript`.

## Review checklist
- AS-MAP-01 Pages only compose layout and sections.
- AS-MAP-02 Components are in `ui/`, `sections/` or `islands/`.
- AS-MAP-03 Repeated content is a collection, not repeated markup.
- AS-MAP-04 Images come from `src/assets/` through `<Image>`/`<Picture>`.
- AS-MAP-05 Site constants come from `src/lib/site.ts`.
- AS-NAM-01 Component names are capitalised, one per file.
- AS-NAM-02 Page files are named as their URL.
- AS-NAM-03 Folder names follow the choice.
- AS-LAY-01 Framework components only where the page changes in the browser, with the latest working directive.
- AS-LAY-02 Hydrated props are serializable; no `.astro` import inside a framework component.
- AS-LAY-03 Data read at build time unless it must be live.
- AS-LAY-04 Metadata set once in the base layout; every page passes title and description.
- AS-PAT-01 Styles scoped; global CSS only in `src/styles/`.
- AS-PAT-02 Conditional classes with `class:list`.
- AS-PAT-03 Images have `alt`; one `<h1>` per page, headings in order.
- AS-PAT-04 Props typed with `interface Props`.
- AS-CON-01 Collection types come from the schema.
- AS-CHO-01 Styling follows the project's option (see `## Styling`).
- AS-CHO-02 No new UI framework.
- AS-CHO-03 Tests follow the project's existing runner, if any.
- AS-CHO-04 Folder names follow the choice.
- AS-CHO-05 No server adapter added.
- AS-PRO-01 No tool configuration changed unasked.
- AS-PRO-02 No edits in `.astro/` or `dist/`.

## Styling
What changes with the styling option (AS-CHO-01). Design tokens are defined once and every component uses them (CORE-UI-01, CORE-ONCE-01).

| Option | Detect | Component styles | Tokens and global styles | Setup |
|---|---|---|---|---|
| CSS (default) | no `sass`, no `tailwindcss` | `<style>` in the component, scoped by default | CSS custom properties in `src/styles/global.css`, imported by the base layout | none |
| SCSS | `sass` or `sass-embedded` in `package.json` | `<style lang="scss">` in the component | partials in `src/styles/` (`_tokens.scss`), loaded with `@use` | install `sass` ([docs](https://docs.astro.build/en/guides/styling/)) |
| Tailwind | `tailwindcss` in `package.json` | utility classes in the markup | `@import "tailwindcss"` and the `@theme` block in `src/styles/global.css`, imported by the base layout | `npx astro add tailwind` (adds `@tailwindcss/vite`) |
