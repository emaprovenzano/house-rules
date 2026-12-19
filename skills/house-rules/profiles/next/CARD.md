<!-- house-rules card: the agent copies this block into the project's CLAUDE.md / AGENTS.md. Keep it short: it is loaded on every task. -->
## Code rules (house-rules, profile `next`)
Where things go:
| What | Where |
|---|---|
| Route files only: `page`, `layout`, `loading`, `error`, `not-found`, `route` | `src/app/` (route groups `(name)` to share a layout) |
| Generic component / form control / shell | `src/components/ui/` · `form/` · `layout/` |
| Component of one domain | `src/components/<domain>/` |
| Server reads of one feature (`import "server-only"`) | `src/features/<feature>/queries.ts` |
| Mutations of one feature (`"use server"`) | `src/features/<feature>/actions.ts` |
| Configured clients (db, auth), env read once | `src/lib/`, `src/config/` |
| Types shared or exchanged with a backend | `src/types/` |

Imports: shared → features → domain components → app. From a parent folder import with `@/`, never `../`.

Before writing:
- Look in `src/components/` and the shared folders for something to reuse; extend it before creating a new one.
- New UI uses the existing components and design tokens.
- Next.js APIs change between versions: check `node_modules/next/dist/docs/` before using one you are not sure of.
- Ask before adding a folder, pattern or dependency not listed here.
- Before changing what a function takes, returns or does, find its callers, tests and fixtures and update them in the same task. Fix a bug once, at its cause.

While writing:
- Touch only what the task needs. Read, create and edit files with the file tools, not with shell commands. Never open `.env` or other files with secrets, not even with grep: the variable names are in `.env.example` or the settings code.
- Server Components by default; `"use client"` only at the top of the smallest interactive component, never on a page or layout.
- Read data in Server Components or `queries.ts`, not with `useEffect`. Every Server Function checks authentication and authorization itself.
- Secrets only on the server: never `NEXT_PUBLIC_*`. Images with `next/image`, fonts with `next/font`, SEO with `metadata` / `generateMetadata`.
- State starts local; compute what can be derived. One component per file, named after it. No barrel `index.ts` files.

Checks: {{CHECKS}}

Reviewing a diff: open `.house-rules/checklist.md`, go through it item by item, and report as its `## Reporting a review` section says.

This card is enough for normal coding: do not load the house-rules skill for it. Load the skill, or open `.house-rules/principles.md` and `.house-rules/profile.md`, only for a review, for `init` / `update` / `analyze`, or for a case this card does not cover.
