<!-- house-rules card: the agent copies this block into the project's CLAUDE.md / AGENTS.md. Keep it short: it is loaded on every task. -->
## Code rules (house-rules, profile `spring`)
Where things go, in one flat package per domain under the root package (`payment`, `user`: singular):
| What | Class |
|---|---|
| REST endpoint | `<Name>Controller` — call the service, return a record |
| Business rule, `@Transactional` | `<Name>Service` — public: the domain's API, records in and out, no web types |
| Query | `<Name>Repository` — package-private |
| JPA entity | `<Name>` — package-private, never returned by a controller |
| Request / response body | `<Name>Request` / `<Name>Response` — records, `@Valid` constraints on the request |
| Exception, exception handler | `shared/`; bean configuration in `config/` |

Calls go controller → service → repository. Another domain is used only through its service and records, never its `internal` package. Start new files from `.house-rules/templates/`.

Before writing:
- Look for an existing service, record, exception or configuration to reuse; extend it before creating a new one.
- Keep each kind of code in its class even when the domain is small.
- Ask before adding a domain, a dependency or a pattern not listed here.
- Before changing what a function takes, returns or does, find its callers, tests and fixtures and update them in the same task. Fix a bug once, at its cause.

While writing:
- Touch only what the task needs. Read, create and edit files with the file tools, not with shell commands. Never open `.env` or other files with secrets, not even with grep: the variable names are in `.env.example` or the settings code.
- Errors: throw an exception from `shared/`; the `@RestControllerAdvice` answers with `ProblemDetail`. No `try/catch` in controllers to build error responses.
- Constructor injection into `final` fields; no Lombok unless the project already uses it.
- A changed request or response record means the frontend types change in the same task.

Checks: {{CHECKS}}

Reviewing a diff: open `.house-rules/checklist.md`, go through it item by item, and report as its `## Reporting a review` section says.

This card is enough for normal coding: do not load the house-rules skill for it. Load the skill, or open `.house-rules/principles.md` and `.house-rules/profile.md`, only for a review, for `init` / `update` / `analyze`, or for a case this card does not cover.
