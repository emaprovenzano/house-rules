# Setup: astro

What the agent does when it sets up a project with this profile (`references/init.md`). The profile's card is `CARD.md`. Module the code imports, as evidence that the folder is an Astro site: `astro`.

## Detect
All of these hold in the folder:
- `package.json` exists and has the key `dependencies.astro`.

Evidence for a part: the condition above, and how many source files import `astro`.

## Add-ons
- Included when their own detect holds: `react-core` (only when the project has React islands), `css`, `scss`, `tailwind`.

## Dev tools
`npm install -D prettier prettier-plugin-astro eslint @eslint/js typescript-eslint eslint-plugin-astro @astrojs/check typescript`. The add-ons' tools are appended to the command (`references/init.md`). With the `css` or `scss` add-on, also append `postcss-html`: stylelint reads the `<style>` blocks of `.astro` files through it.

## Files to copy
| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/.prettierrc` | `.prettierrc` | `.prettierrc`, `.prettierrc.*`, `prettier.config.*` | | copy, then add plugins to existing config: `prettier-plugin-astro` |
| `files/eslint.config.js` | `eslint.config.js` | `eslint.config.*` | | copy |

`add plugins to existing config`: the `plugins` list of the Prettier config the project ends up with (the copied one, or the one that was kept) must hold `prettier-plugin-astro` (`.astro` files need the Astro parser). The Tailwind add-on appends its own plugin after this one.

## Checks
`{files}` = the changed files whose extension is `.astro`, `.ts`, `.tsx`, `.js` or `.mjs` (so `astro.config.mjs` and the tool configs are linted and formatted too). `{package}` is not used.

| step | command | scope |
|---|---|---|
| format fix | `npx prettier --write {files}` | changed files |
| lint | `npx eslint {files}` | changed files |
| typecheck | `npx astro check --minimumSeverity error` | whole project |

Not on the card (pre-commit, CI, one-time formatting; `references/checks.md`):

| step | command | scope |
|---|---|---|
| format check | `npx prettier --check {files}` | changed files |
| lint fix | `npx eslint --fix {files}` | changed files |
| format all (once, in its own commit) | `npx prettier --write "src/**/*.{astro,ts,tsx,js,mjs}" "*.{js,mjs,ts}"` | whole project |

Add-on linters (stylelint) follow the add-ons' own `SETUP.md`. With `css` or `scss`, their `{files}` also take the changed `.astro` files, since component styles live in `<style>` blocks there.

## Templates
With the `scss` add-on, the template `src/layouts/BaseLayout.astro` imports `../styles/global.scss` instead of `../styles/global.css`: change that one line when copying it.

## Notes
- oxlint does not read `.astro` files: ESLint with `eslint-plugin-astro` lints `.astro`, `.ts`, `.tsx`, `.js` and `.mjs`. The config files at the project root run in Node: `eslint.config.js` declares the Node globals they use (`process`, `console`, `URL`) for them, without a new dependency.
- `astro check` type-checks the `.astro` and `.ts` files of the TypeScript project; `--minimumSeverity error` makes only errors count.
