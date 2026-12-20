# Setup: react

What the agent does when it sets up a project with this profile (`references/init.md`). The profile's card is `CARD.md`. Module the code imports, as evidence that the folder is a React app: `react`.

## Detect
All of these hold in the folder:
- `package.json` exists and has the key `dependencies.react` (`react` inside `dependencies`).
- Not: `package.json` has the key `dependencies.astro` (Astro has its own profile).
- Not: `package.json` has the key `dependencies.next` (Next.js has its own profile).

Evidence for a part: the three conditions above, and how many source files import `react`.

## Variants
The first variant whose condition holds replaces the dev tools command, the lint commands and the files to copy below; everything else stays.

| Name | Condition | What changes |
|---|---|---|
| `eslint` | the folder has a file matching `eslint.config.*` | see below |

`eslint` (RE-CHO-06: a project that already uses ESLint keeps it):
- Dev tools command: `npm install -D prettier typescript @types/react @types/react-dom eslint@9 @eslint/js@9 typescript-eslint eslint-plugin-react-hooks eslint-plugin-import eslint-import-resolver-typescript eslint-config-prettier globals`
- Lint: `npx eslint {files}`. Lint fix: `npx eslint --fix {files}`.
- Files to copy, instead of the table below:

| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/.prettierrc` | `.prettierrc` | `.prettierrc`, `.prettierrc.*`, `prettier.config.*` | | copy |
| `files/eslint.config.js` | `eslint.config.js` | `eslint.config.*` | | copy |

## Add-ons
- Always included: `react-core`.
- Included when their own detect holds: `css`, `scss`, `tailwind`.

## Dev tools
`npm install -D prettier typescript oxlint @types/react @types/react-dom` (the `eslint` variant has its own command, above). The add-ons' tools are appended to the command (`references/init.md`).

## Files to copy
| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/.prettierrc` | `.prettierrc` | `.prettierrc`, `.prettierrc.*`, `prettier.config.*` | | copy |
| `files/oxlint.config.ts` | `oxlint.config.ts` | `oxlint.config.*`, `eslint.config.*` | `.oxlintrc.json` | copy |

## Checks
`{files}` = the changed files whose extension is `.ts` or `.tsx`. `{package}` is not used.

| step | command | scope |
|---|---|---|
| format fix | `npx prettier --write {files}` | changed files |
| lint | `npx oxlint --quiet {files}` (`eslint` variant: `npx eslint {files}`) | changed files |
| typecheck | one command per tsconfig, see below | whole project |

Typecheck: run `npx tsc --noEmit --incremental false --composite false --pretty false -p <cfg>` for each tsconfig that holds files:
- the root `tsconfig.json` when its `files` / `include` is not empty (a solution tsconfig has `files: []`; an `extends` can supply them). Once TypeScript is installed, `npx tsc --showConfig -p tsconfig.json` settles it: the printed `files` list is not empty;
- and each project in its `references` (a reference that is a folder means `<folder>/tsconfig.json`) that holds files, checked the same way.

Write one command for each such tsconfig on the card. Never `tsc -b`.

Not on the card (pre-commit, CI, one-time formatting; `references/checks.md`):

| step | command | scope |
|---|---|---|
| format check | `npx prettier --check {files}` | changed files |
| lint fix | `npx oxlint --fix {files}` (`eslint` variant: `npx eslint --fix {files}`) | changed files |
| format all (once, in its own commit) | `npx prettier --write "src/**/*.{ts,tsx}"`; include `.css` / `.scss` when styling add-ons apply (`"src/**/*.{ts,tsx,scss}"`) | whole project |

Add-on linters (stylelint) follow the add-ons' own `SETUP.md`. When `css`, `scss`, or `tailwind` add-ons apply, `format fix` (and `format all`) also include `.css` / `.scss` files under `src/`.

## Notes
- `oxlint --quiet` drops warnings, so only errors are shown.
- Typecheck is one command per tsconfig and not `tsc -b`: `tsc -b` stops with TS6310 on a solution tsconfig whose referenced project disables emit, and it leaves `*.tsbuildinfo` files in the project. `--incremental false --composite false` also keeps a composite project from writing them.
- `oxlint.config.ts` cannot sit next to a `.oxlintrc.json` (the one the Vite template ships): the plan shows it as `ASK replace`, and it is replaced only with the user's OK.
- Frameworks built on React have their own profiles (`next`, `astro`), which is why those two are excluded in Detect.
