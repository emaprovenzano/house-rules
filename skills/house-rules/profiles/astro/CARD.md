<!-- house-rules card: the agent copies this block into the project's CLAUDE.md / AGENTS.md. Keep it short: it is loaded on every task. -->
## Code rules (house-rules, profile `astro`)
Where things go:
| What | Where |
|---|---|
| Route / page (composes layout + sections) | `src/pages/` |
| Page block: hero, features, pricing, FAQ | `src/components/sections/` |
| Generic component | `src/components/ui/` |
| Interactive framework component (only if needed) | `src/components/islands/` |
| `<head>`, metadata, global styles import | `src/layouts/BaseLayout.astro` |
| Repeated content (features, FAQ, posts) | collection: `src/content/<name>/` + schema in `src/content.config.ts` |
| Images | `src/assets/`, shown with `<Image>` / `<Picture>`; `public/` only for files served as they are |
| Site name, URL, navigation | `src/lib/site.ts` |

Imports: `lib/` → components → layouts → pages. From a parent folder, import with `@/` when `tsconfig.json` has that alias; otherwise relative paths. Never import an `.astro` file in a framework component.

Before writing:
- Look in `src/components/` and `src/lib/` for something to reuse; start new files from `.house-rules/templates/`.
- New UI uses the existing components and design tokens.
- Ask before adding a folder, an integration or a dependency not listed here.
- Before changing what a function takes, returns or does, find its callers, tests and fixtures and update them in the same task. Fix a bug once, at its cause.

While writing:
- Touch only what the task needs. Read, create and edit files with the file tools, not with shell commands. Never open `.env` or other files with secrets, not even with grep: the variable names are in `.env.example` or the settings code.
- `.astro` components by default; a framework island only for UI that changes in the browser, with `client:visible` or `client:idle` before `client:load`.
- Styles scoped in the component's `<style>`; global CSS only in `src/styles/`. An `<Image>`, `<Picture>` or imported SVG in the template takes the component's scoped styles: give it a class, never `:global()`. Conditional classes with `class:list`.
- Every image has `alt`; one `<h1>` per page. Every page passes `title` and `description` to the layout.
- Props typed with `interface Props`.

Checks: {{CHECKS}}

Reviewing a diff: open `.house-rules/checklist.md`, go through it item by item, and report as its `## Reporting a review` section says.

This card is enough for normal coding: do not load the house-rules skill for it. Load the skill, or open `.house-rules/principles.md` and `.house-rules/profile.md`, only for a review, for `init` / `update` / `analyze`, or for a case this card does not cover.
