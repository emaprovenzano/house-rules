<!-- house-rules card: the agent copies this block into the project's CLAUDE.md / AGENTS.md. Keep it short: it is loaded on every task. -->
## Code rules (house-rules, profile `react`)
Where things go:
| What | Where |
|---|---|
| Generic component / form control / shell | `src/components/ui/` · `form/` · `layout/` |
| Component of one domain | `src/components/<domain>/` (same name as its feature) |
| Route / page | `src/app/routes/` |
| Feature logic: api, hooks, state, types, helpers | `src/features/<feature>/{api,hooks,stores,types,utils}/` |
| Logic or types used by several features, backend types | `src/hooks/`, `src/types/`, `src/utils/`, `src/lib/` |

Imports: shared → features → domain components → app. A feature never imports another feature or any component; a domain component takes logic only from its own feature but may use any component. From a parent folder import with `@/`, never `../`.

Before writing:
- Look in `src/components/` and the shared folders for something to reuse; extend it (a prop, a variant) before creating a new one. If reuse means moving a file to the right place, move it and say so.
- New UI uses the existing components and design tokens.
- Ask before adding a folder, pattern or dependency not listed here.
- Before changing what a function takes, returns or does, find its callers, tests and fixtures and update them in the same task. Fix a bug once, at its cause.

While writing:
- Touch only what the task needs. Read, create and edit files with the file tools, not with shell commands. Never open `.env` or other files with secrets, not even with grep: the variable names are in `.env.example` or the settings code.
- After changing the router, `main.tsx` or `App.tsx`, run the end-to-end tests or open the app: unit tests do not use the real router.
- State starts local; compute what can be derived instead of storing it. No `fetch` in components: use the feature's `api/`.
- One component per file, named after it. No barrel `index.ts` files.

Checks: {{CHECKS}}

Reviewing a diff: open `.house-rules/checklist.md`, go through it item by item, and report as its `## Reporting a review` section says.

This card is enough for normal coding: do not load the house-rules skill for it. Load the skill, or open `.house-rules/principles.md` and `.house-rules/profile.md`, only for a review, for `init` / `update` / `analyze`, or for a case this card does not cover.
