---
id: express
name: Express 5 + TypeScript (Node)
version: 0.1.0
source: published
extends: null
---

<!-- Detection, gate commands and installed config files are in profile.toml. -->

# Express 5 + TypeScript (Node)

An HTTP API written with Express 5 in TypeScript, run by Node.

Express prescribes no folder structure. Its guides fix how errors flow: errors thrown by `async` handlers reach the error handler with no extra work, the error handler has four arguments and is registered last, and it hands the error to Express when the headers are already sent ([Error handling](https://expressjs.com/en/guide/error-handling.html)); logs go through a logger such as Pino, not `console` ([Performance best practices](https://expressjs.com/en/advanced/best-practice-performance.html)). The structure follows [nodebestpractices](https://github.com/goldbergyoni/nodebestpractices): code grouped **by business component**, each in three tiers (entry point, logic, data), with `req`/`res` kept out of the logic, config validated at startup, input validated at the boundary, one central error handler. Errors are returned as RFC 9457 problems, the same body as the `spring` profile. It is a documented choice, not an official standard.

Node runs `.ts` files directly (type stripping, stable since Node 24.12; [Node.js TypeScript](https://nodejs.org/api/typescript.html)): there is no build step, and only TypeScript syntax that can be erased is allowed.

## Map
```
src/
  server.ts                  starts the HTTP server, stops it on SIGTERM
  app.ts                     builds the app: middleware, one router per domain, not-found, error handler last
  core/
    config.ts                settings: environment read and validated once (zod)
    logger.ts                the logger (pino)
    errors.ts                AppError and its subclasses, not-found, the error handler (RFC 9457)
    db.ts                    database client, if any
    middleware/              middleware shared by every domain (validate.ts, auth.ts)
  <domain>/                  one folder per domain (payments, users); only the files it needs
    <domain>.router.ts       routes: path → middleware → controller
    <domain>.controller.ts   read the request, call the service, write the response
    <domain>.service.ts      business rules; plain values in and out, no Express
    <domain>.repository.ts   data access
    <domain>.schemas.ts      zod schemas of the requests, types of the responses
tests/                       mirrors src/ (tests/payments/payments.service.test.ts)
```

| What | Where |
|---|---|
| Route | `src/<domain>/<domain>.router.ts`, mounted in `src/app.ts` |
| Request handler | `src/<domain>/<domain>.controller.ts` |
| Business rule | `src/<domain>/<domain>.service.ts` |
| Query | `src/<domain>/<domain>.repository.ts` |
| Request schema, response type | `src/<domain>/<domain>.schemas.ts` |
| Error | `src/core/errors.ts` (`AppError` subclasses) |
| Setting, environment variable | `src/core/config.ts` |
| Middleware used by every domain | `src/core/middleware/` |
| Test | `tests/<domain>/` |

Starting files are in `templates/` (in a project: `.house-rules/templates/`): `app.ts`, `server.ts`, `core/`, a complete `payments` domain, `package.json` scripts. They fix the shape, not the content.

- **EX-MAP-01** `review` — `src/app.ts` builds the app (middleware, routers, not-found, error handler last) and never listens; `src/server.ts` only starts and stops the server, so tests import the app.
- **EX-MAP-02** `review` — Each domain is a folder `src/<domain>/` with the files above; create only those it needs, but keep each kind of code in its file even when the domain is small.
- **EX-MAP-03** `review` — Code shared by every domain lives in `src/core/`; tests live in `tests/`, mirroring `src/`.

## Naming
- **EX-NAM-01** `review` — Folders and files are lowercase; a domain folder is plural (`payments`) and its files are `<domain>.<role>.ts`. Imports keep the `.ts` extension (Node needs it).
- **EX-NAM-02** `review` — A request schema is `<Name><Role>Schema` and its type `<Name><Role>` (`PaymentCreateSchema`, `PaymentCreate`); a response type is `<Name>Public`.

## Layers
Inside a domain, calls go one way: router → controller → service → repository. Schemas are imported by all of them and import none of them.

| File | May import | Must not contain |
|---|---|---|
| `router` | controller, schemas, `core/middleware` | business rules, queries |
| `controller` | its service, other domains' services, schemas | queries, business rules |
| `service` | its repository, other domains' services, schemas, `core` | Express, `req`, `res`, status codes |
| `repository` | schemas, `core/db` | business rules, Express |

- **EX-LAY-01** `enforced` — Inside a domain imports go one way: router → controller → service → repository; schemas import no other file of a domain; only routers, controllers and `core` import Express.
- **EX-LAY-02** `enforced` — A domain never imports another domain's repository, controller or router; it calls that domain's service.
- **EX-LAY-03** `enforced` — `src/core/` imports no domain.
- **EX-LAY-04** `review` — A service takes plain values and returns plain values or response types; the controller is the only place that reads `req` and writes `res`.

## Patterns
- **EX-PAT-01** `review` — Handlers are `async` functions with no wrapper (`express-async-handler`) and no `try/catch` just to call `next`: Express 5 passes their errors to the error handler.
- **EX-PAT-02** `review` — Errors are `AppError` subclasses thrown by services or middleware; one error handler in `core/errors.ts`, registered last in `app.ts`, answers with an RFC 9457 problem (`application/problem+json`: `type`, `title`, `status`, `detail`, `instance`) and calls `next(err)` when the headers are already sent.
- **EX-PAT-03** `review` — Request bodies are validated in the router with `validateBody(<Schema>)`; types come from the schema (`z.infer`), never written twice.
- **EX-PAT-04** `enforced` — No `console`: log through `core/logger.ts`.
- **EX-PAT-05** `enforced` — `process.env` is read only in `core/config.ts`, validated with zod at startup; the rest of the code imports `config`.
- **EX-PAT-06** `enforced` — Only erasable TypeScript: no `enum`, no namespaces with code, no parameter properties; types are imported with `import type`.

```ts
// src/payments/payments.controller.ts
import type { Request, Response } from "express";
import type { PaymentPublic } from "./payments.schemas.ts";

import * as service from "./payments.service.ts";

export async function getPayment(req: Request<{ id: string }>, res: Response<PaymentPublic>) {
  res.json(await service.getPayment(req.params.id));
}
```

## Contracts
- **EX-CON-01** `review` — The schemas in `<domain>.schemas.ts` are the contract with the frontend; the frontend's types follow them (or are generated from an OpenAPI document built from them), and a change to a schema updates the frontend in the same task.

## Choices
Defaults for a new project. An existing project's choice, or the user profile, wins.

- **EX-CHO-01** `review` — Runtime: Node 24 LTS or newer runs `src/server.ts` directly (`node --watch` in development); `tsx` or a `tsc` build if the project has one.
- **EX-CHO-02** `review` — Data: no database library is imposed (Prisma, Drizzle, Kysely, a driver); whatever the project uses lives behind the repository.
- **EX-CHO-03** `review` — TypeScript 7 for type checking, oxlint for linting (typescript-eslint does not run on TypeScript 7 yet). A project with ESLint keeps it; the layer rules are then review items.
- **EX-CHO-04** `review` — Tests: none by default (no `test` gate in `profile.toml`); with a runner (`node:test`, vitest), new code follows the existing tests.
- **EX-CHO-05** `review` — Express 5. In an Express 4 project async errors do not reach the error handler by themselves: keep the project's existing wrapper.

## Protected paths
- **EX-PRO-01** `review` — Tool configuration (`package.json` dependencies, lock files, `tsconfig.json`, `oxlint.config.ts`, `.prettierrc`) changes only when the task asks for it.
- **EX-PRO-02** `review` — Applied database migrations are never edited; a change is a new migration.

## Gates
| Rules | Tool | Config | Mode |
|---|---|---|---|
| CORE-FORMAT-01 | `prettier --check` on changed files | checks/.prettierrc | block |
| CORE-DONE-03, EX-LAY-01, EX-LAY-02, EX-LAY-03, EX-PAT-04, EX-PAT-05 | `oxlint -f agent --quiet` on changed files (`no-unused-vars`, `no-restricted-imports` by file role, `no-console`, `node/no-process-env`) | checks/oxlint.config.ts | block |
| EX-PAT-06 | `tsc` (`erasableSyntaxOnly`, `verbatimModuleSyntax`, `strict`) | checks/tsconfig.json | block |

The layer rules match the import string by file role (`./payments.repository.ts`, `../users/users.repository.ts`), so a new domain needs no config change. `tsc` looks at the whole project and runs once, when the agent finishes.

Dev dependencies for the checks: `prettier`, `typescript@7`, `oxlint`, `@types/node`, `@types/express`.

## Review checklist
- EX-MAP-01 `app.ts` builds, `server.ts` listens.
- EX-MAP-02 Each kind of code in its file of the domain.
- EX-MAP-03 Shared code in `core/`; tests mirror `src/`.
- EX-NAM-01 Lowercase names, plural domains, `<domain>.<role>.ts`, `.ts` in imports.
- EX-NAM-02 Schema and type names carry their role.
- EX-LAY-04 Services take and return plain values; only controllers touch `req`/`res`.
- EX-PAT-01 No async wrappers or `try/catch` around `next`.
- EX-PAT-02 `AppError` subclasses; one RFC 9457 error handler, registered last.
- EX-PAT-03 Bodies validated in the router; types from `z.infer`.
- EX-CON-01 Frontend types follow the changed schemas.
- EX-CHO-01 Runtime follows the project's choice.
- EX-CHO-02 Data access behind the repository.
- EX-CHO-03 Type checker and linter follow the project's choice.
- EX-CHO-04 Tests follow the project's runner, if any.
- EX-CHO-05 Express version's error flow respected.
- EX-PRO-01 No tool configuration changed unasked.
- EX-PRO-02 No applied migration edited.

## Toolchains
| Tool | Detect | Commands |
|---|---|---|
| npm | `package-lock.json` | `npm ci`, `npx <tool>` |
| pnpm | `pnpm-lock.yaml` | `pnpm install`, `pnpm exec <tool>` instead of `npx` |
| Yarn | `yarn.lock` | `yarn`, `yarn <tool>` instead of `npx` |
