# Setup: express

What the agent does when it sets up a project with this profile (`references/init.md`). The profile's card is `CARD.md`. Module the code imports, as evidence that the folder is an Express app: `express`.

## Detect
All of these hold in the folder:
- `package.json` exists and has the key `dependencies.express`.

Evidence for a part: the condition above, and how many source files import `express`.

## Variants
The first variant whose condition holds replaces the dev tools command, the lint commands and the files to copy below; everything else stays.

| Name | Condition | What changes |
|---|---|---|
| `eslint` | the folder has a file matching `eslint.config.*` | see below |

`eslint` (EX-CHO-03: a project that already uses ESLint keeps it):
- Dev tools command: `npm install -D prettier typescript@7 @types/node @types/express`
- Lint: `npx eslint {files}`. Lint fix: `npx eslint --fix {files}`.
- Files to copy, instead of the table below (the existing `eslint.config.*` is kept):

| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/.prettierrc` | `.prettierrc` | `.prettierrc`, `.prettierrc.*`, `prettier.config.*` | | copy |
| `files/tsconfig.json` | `tsconfig.json` | `tsconfig.json` | | copy |

Note: with the `eslint` variant, layer rules (`EX-LAY-01..03`) and `EX-PAT-04`/`EX-PAT-05` become review items unless the project's ESLint config enforces them.

## Dev tools
`npm install -D prettier typescript@7 oxlint @types/node @types/express` (the `eslint` variant has its own command, above)

## Files to copy
| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/.prettierrc` | `.prettierrc` | `.prettierrc`, `.prettierrc.*`, `prettier.config.*` | | copy |
| `files/oxlint.config.ts` | `oxlint.config.ts` | `oxlint.config.*`, `eslint.config.*` | `.oxlintrc.json` | copy |
| `files/tsconfig.json` | `tsconfig.json` | `tsconfig.json` | | copy |

## Checks
`{files}` = the changed files whose extension is `.ts`. `{package}` is not used.

| step | command | scope |
|---|---|---|
| format fix | `npx prettier --write {files}` | changed files |
| lint | `npx oxlint --quiet {files}` (`eslint` variant: `npx eslint {files}`) | changed files |
| typecheck | `npx tsc --noEmit --incremental false --pretty false` | whole project |

Not on the card (pre-commit, CI, one-time formatting; `references/checks.md`):

| step | command | scope |
|---|---|---|
| format check | `npx prettier --check {files}` | changed files |
| lint fix | `npx oxlint --fix {files}` (`eslint` variant: `npx eslint --fix {files}`) | changed files |
| format all (once, in its own commit) | `npx prettier --write "src/**/*.ts"` | whole project |

## Notes
- `oxlint --quiet` drops warnings, so only errors are shown. Without `-f agent` oxlint's default output still prints the rule's message.
- `--noEmit --incremental false` keeps `tsc` from leaving files (`tsconfig.tsbuildinfo`) in the project.
