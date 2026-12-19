# Setup: next

What the agent does when it sets up a project with this profile (`references/init.md`). The profile's card is `CARD.md`. Module the code imports, as evidence that the folder is a Next.js app: `next`.

## Detect
All of these hold in the folder:
- `package.json` exists and has the key `dependencies.next`.

Evidence for a part: the condition above, and how many source files import `next`.

## Add-ons
- Always included: `react-core`.
- Included when their own detect holds: `css`, `scss`, `tailwind`.

## Dev tools
`npm install -D prettier eslint eslint-config-next typescript @types/react @types/node`. The add-ons' tools are appended to the command (`references/init.md`).

## Files to copy
| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/.prettierrc` | `.prettierrc` | `.prettierrc`, `.prettierrc.*`, `prettier.config.*` | | copy |
| `files/eslint.config.mjs` | `eslint.config.mjs` | `eslint.config.*` | | copy |

## Checks
`{files}` = the changed files whose extension is `.ts` or `.tsx`. `{package}` is not used.

| step | command | scope |
|---|---|---|
| format fix | `npx prettier --write {files}` | changed files |
| lint | `npx eslint {files}` | changed files |
| typecheck | `npx next typegen && npx tsc --noEmit --incremental false --pretty false` | whole project |

Not on the card (pre-commit, CI, one-time formatting; `references/checks.md`):

| step | command | scope |
|---|---|---|
| format check | `npx prettier --check {files}` | changed files |
| lint fix | `npx eslint --fix {files}` | changed files |
| format all (once, in its own commit) | `npx prettier --write "src/**/*.{ts,tsx}"` when `src/` exists; otherwise the existing top-level code folders (`"app/**/*.{ts,tsx}"` plus any existing `components/`, `features/`, `lib/`); include `.css` / `.scss` when styling add-ons apply | whole project |

Add-on linters (stylelint) follow the add-ons' own `SETUP.md`. When `css`, `scss`, or `tailwind` add-ons apply, `format fix` also includes `.css` / `.scss` files.

## Notes
- `next lint` was removed in Next.js 16: ESLint runs directly, with `eslint-config-next`. That config sets unused code and the `<img>` / `<head>` rules to `warn`; `files/eslint.config.mjs` raises them to `error` (CORE-DONE-03, NX-PAT-01), so projects keeping a custom `eslint.config.*` will not crash on missing plugin rules (`init` reports any uncovered rules instead).
- `next typegen` writes the route types (`PageProps`, `LayoutProps`, typed links) that `tsc` needs.
