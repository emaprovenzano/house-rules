# Core principles

Rules for every agent that writes, changes or reviews code, in every stack. They say how to write code, not which tools or folders to use: the active profile adds the Map (where each kind of thing goes) and the Structure (layers, naming, patterns), and the project's `.house-rules/deviations.md` adds project-specific exceptions. A deviation can change or disable a profile rule by ID; it can never override a `CORE-*` rule. Precedence: project deviations, then user profile, then published profile. The core always applies.

Type `enforced` means a tool decides the rule: every profile must wire a gate for each `CORE-*` `enforced` rule in its `## Gates` table. Type `review` means it is checked by reading the diff against the review checklist.

There is no limit on file or function length. Short files are the result of the rules below, not a target.

## Think before coding
- **CORE-THINK-01** `review` — State your assumptions. If there are several reasonable interpretations, list them instead of choosing silently.
- **CORE-THINK-02** `review` — Ask only when the ambiguity affects architecture or the action is irreversible; otherwise pick the most reasonable option, state it, and proceed.
- **CORE-THINK-03** `review` — If a simpler approach than the requested one exists, say so before implementing.

## Reuse before creating
- **CORE-REUSE-01** `review` — Before creating anything (file, component, function, type, style, endpoint, test helper), search the code by name and by behaviour, starting with the shared places listed in the profile's Map. Use the project's index or graph if it has one.
- **CORE-REUSE-02** `review` — If something fits, use it. If it is almost right, extend it (a prop, a variant, a parameter). Create a new piece only if neither works, and say in the report why the existing one did not fit.
- **CORE-REUSE-03** `review` — A new piece that more than one feature can use goes in the shared place the Map names, never inside the feature that first needed it. If reusing an existing piece means moving it there, move it, update its callers, and say so in the report; ask only if the move touches more than a few files.
- **CORE-REUSE-04** `review` — Every new file goes where the profile's Map puts its kind (page, component, type, model, route…). If the Map has no place for it, ask.

## One thing, once
- **CORE-ONCE-01** `review` — Do not write logic, constants, labels, enums, types or design tokens that already exist elsewhere; import them.
- **CORE-ONCE-02** `review` — When code you touch contains duplicates, merge them into one in the same change and update the callers.
- **CORE-ONCE-03** `review` — Report duplicates you notice outside the code you touch; do not fix them unasked.

## One responsibility
- **CORE-RESP-01** `review` — A file holds one thing and is named after it. A function does one job and its name says which.
- **CORE-RESP-02** `review` — Split a function or file only along mixed jobs (fetch + transform + render, validate + persist + notify). That is the only reason to split.

## Layers
- **CORE-LAYER-01** `review` — Calls go one way through the layers the profile defines (entry point, service, data access, model). Do not skip a layer and do not call back up.
- **CORE-LAYER-02** `review` — Entry points (page, router, controller, command) are thin: read input, call one service function, return or render the result. No business rules there.
- **CORE-LAYER-03** `review` — Data access (queries, HTTP calls to other systems) lives only in the data layer.

## Contracts
- **CORE-CONTRACT-01** `review` — A type shared across a boundary (frontend and backend, service and client) is defined once, in the place the profile's Contracts section names.
- **CORE-CONTRACT-02** `review` — When you change a shared type, update the other side in the same task. Never leave the two sides out of sync.

## UI consistency
- **CORE-UI-01** `review` — New UI is built from the existing components and design tokens of the app, so it looks and behaves like the rest.
- **CORE-UI-02** `review` — A different look is a variant of the existing component, never a copy of it and never a restyle from outside it.

## Simplicity
- **CORE-SIMPLE-01** `review` — Write the minimum code that solves the request. No unrequested features, abstractions or configurability.
- **CORE-SIMPLE-02** `review` — No error handling for scenarios that cannot happen.
- **CORE-SIMPLE-03** `review` — Before writing new code, check the cheaper answers and stop at the first one that is enough: the task needs no code (say so in the report); the project already has it (CORE-REUSE-01); the language's standard library or the platform covers it; an installed dependency covers it (CORE-EFF-05). Only then write new code, as little as the task needs. Compact code is fine only when it reads clearly the first time.
- **CORE-SIMPLE-04** `review` — Keeping code small is never a reason to drop validation of outside input (CORE-ERR-03), the handling that keeps user data from being lost or corrupted, security checks, accessibility, or a requirement the user stated.

## Efficiency
- **CORE-EFF-01** `review` — Derive instead of storing: compute from existing state or data rather than keeping a second copy and syncing it.
- **CORE-EFF-02** `review` — No repeated work: one request per data need, no fetch in a loop, no N+1 queries, no heavy work on a hot path.
- **CORE-EFF-03** `review` — Lists that come from a server or a database are paginated or bounded.
- **CORE-EFF-04** `review` — Cache or memoise only where the cost is measured, and say where in the report.
- **CORE-EFF-05** `review` — Prefer the platform and the libraries already in the project. Add no new dependency without the user's approval.

## Errors and input
- **CORE-ERR-01** `review` — Errors go through the project's error path (handler, envelope, exception type). No ad hoc error formats.
- **CORE-ERR-02** `review` — No silent catch: an error is handled, rethrown or reported, never swallowed. A profile may also enforce it with a linter rule.
- **CORE-ERR-03** `review` — Inputs from outside (request bodies, query params, files, environment) are validated at the boundary.
- **CORE-ERR-04** `review` — Secrets stay out of the context: never read `.env*` or credential files; learn the variable names from `.env.example` or the code that loads them.

## Changing existing code
- **CORE-CHANGE-01** `review` — Touch only what the task needs; every changed line traces back to the request. Match the style already there.
- **CORE-CHANGE-02** `review` — If the existing structure breaks these rules where you work, report it and propose the fix. Do not restructure unasked.
- **CORE-CHANGE-03** `review` — If the task cannot be done without breaking the architecture, stop, explain the conflict, propose an alternative, and wait.
- **CORE-CHANGE-04** `review` — The smallest solution, never an unfinished change (CORE-CHANGE-01 includes what the change breaks). Before editing, list what the change must reach: the callers of every function whose signature, return value or behaviour changes, and the tests, fixtures, config and exports that depend on it. Update them in the same task. A bug is fixed once, at its cause in the shared code, not in the one caller where it showed up.

## Formatting
- **CORE-FORMAT-01** `enforced` — Spacing, blank lines, indentation and line breaks belong to the formatter; no other rule covers them. Run the project's formatter, with its committed config (the same one the editor uses on save), on the files you touch.
- **CORE-FORMAT-02** `review` — Format only files you touch. If a touched file was not formatted before, put the reformat in a separate commit before the change (or report it), so the task diff stays readable.

## Done means verified
- **CORE-DONE-01** `review` — Turn the task into a verifiable goal. A change is done when the project's checks pass and you ran the code path you changed (test, script or app). A change to the wiring of the app (router, entry file, app factory) is run through the real app, not only through unit tests that build their own.
- **CORE-DONE-02** `review` — Say plainly what you could not run or verify.
- **CORE-DONE-03** `enforced` — No unused code (imports, variables, functions), checked by the linter or type checker. Remove only what your own change made unused; report other dead code without touching it.
- **CORE-DONE-04** `review` — No commented-out code, no scratch or debug files, and no `TODO` left without telling the user.
- **CORE-DONE-05** `review` — A known limit left on purpose (code simpler than the general case would need) gets a comment `hr-note: <what it does not handle>, <when to replace it>` and a line in the report. `grep -rn "hr-note:"` lists them all.

## Naming and comments
- **CORE-NAME-01** `review` — Names are in English, specific, and keep the same stem across layers (`ticket` becomes `Ticket`, `ticketService`, `TicketListPage`).
- **CORE-NAME-02** `review` — Comments say why, not what. They do not narrate the code or the history of the change; that goes in the commit.

## When a rule does not fit
- **CORE-ASK-01** `review` — Do not invent a new folder, pattern or convention. Ask first.
