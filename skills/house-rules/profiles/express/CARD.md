<!-- house-rules card: the agent copies this block into the project's CLAUDE.md / AGENTS.md. Keep it short: it is loaded on every task. -->
## Code rules (house-rules, profile `express`)
Where things go, inside `src/<domain>/` (plural name, files `<domain>.<role>.ts`):
| What | File |
|---|---|
| Route, mounted in `src/app.ts` | `<domain>.router.ts` — path → `validateBody(schema)` → controller |
| Request handler | `<domain>.controller.ts` — read `req`, call the service, write `res` |
| Business rule | `<domain>.service.ts` — plain values in and out, no Express |
| Query | `<domain>.repository.ts` |
| Request schema (zod) / response type | `<domain>.schemas.ts` |
| Settings, logger, errors, shared middleware | `src/core/` |

Imports, inside a domain: router → controller → service → repository; schemas import none of them. Another domain is used only through its service. `src/core/` imports no domain. `src/app.ts` builds the app, `src/server.ts` only listens. Start new files from `.house-rules/templates/`.

Before writing:
- Look for an existing service, schema, error or middleware to reuse; extend it before creating a new one.
- Keep each kind of code in its file even when the domain is small.
- Ask before adding a domain, a dependency or a pattern not listed here.
- Before changing what a function takes, returns or does, find its callers, tests and fixtures and update them in the same task. Fix a bug once, at its cause.

While writing:
- Touch only what the task needs. Read, create and edit files with the file tools, not with shell commands. Never open `.env` or other files with secrets, not even with grep: the variable names are in `.env.example` or the settings code.
- Errors: throw an `AppError` subclass from `core/errors.ts`; never answer errors from a controller, never wrap handlers or `try/catch` just to call `next` (Express 5).
- Imports end in `.ts`; `import type` for types; no `enum` or parameter properties (Node runs the files as they are).
- A changed schema means the frontend types change in the same task.

Checks: {{CHECKS}}

Reviewing a diff: open `.house-rules/checklist.md`, go through it item by item, and report as its `## Reporting a review` section says.

This card is enough for normal coding: do not load the house-rules skill for it. Load the skill, or open `.house-rules/principles.md` and `.house-rules/profile.md`, only for a review, for `init` / `update` / `analyze`, or for a case this card does not cover.
