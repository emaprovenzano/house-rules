<!-- house-rules card: the agent copies this block into the project's CLAUDE.md / AGENTS.md. Keep it short: it is loaded on every task. -->
## Code rules (house-rules, profile `fastapi`)
Where things go, inside `{{PACKAGE}}/<domain>/` (plural name, one package per domain):
| What | Module |
|---|---|
| Endpoint | `router.py` — read input, call the service, return a schema |
| Request / response body (Pydantic) | `schemas.py` |
| Business rule | `service.py` — returns schemas, never tables |
| Query | `repository.py` |
| Table (SQLAlchemy) | `models.py` |
| Dependency | `dependencies.py`; shared by every domain: `{{PACKAGE}}/core/dependencies.py` |
| Settings, db, security, base errors | `{{PACKAGE}}/core/` |

Imports, inside a domain: router → dependencies → service → repository → models. `schemas` and `models` never import each other. A router never imports SQLAlchemy. Another domain is used only through its `service`, never its `repository` or `models`. A service never re-exports repository classes or tables: it exposes functions that return schemas.

Before writing:
- Look for an existing service, schema or dependency to reuse; extend it before creating a new one. If reuse means moving code to the right module, move it and say so.
- Keep each kind of code in its module even when the domain is small.
- Ask before adding a domain, a dependency or a pattern not listed here.
- Before changing what a function takes, returns or does, find its callers, tests and fixtures and update them in the same task. Fix a bug once, at its cause.

While writing:
- Touch only what the task needs. Read, create and edit files with the file tools, not with shell commands. Never open `.env` or other files with secrets, not even with grep: the variable names are in `.env.example` or the settings code.
- Every endpoint declares its response type. `async def` only if everything it awaits is non-blocking.
- A changed schema means the frontend types change in the same task.

Checks: {{CHECKS}}

Reviewing a diff: open `.house-rules/checklist.md`, go through it item by item, and report as its `## Reporting a review` section says.

This card is enough for normal coding: do not load the house-rules skill for it. Load the skill, or open `.house-rules/principles.md` and `.house-rules/profile.md`, only for a review, for `init` / `update` / `analyze`, or for a case this card does not cover.
