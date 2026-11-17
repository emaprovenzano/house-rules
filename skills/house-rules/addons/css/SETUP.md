# Setup: css

Add-on for plain CSS (CSS Modules or the framework's scoped styles). Its card line is `CARD.md`: insert it in the card just before the `Checks:` line.

## Detect
No condition: it applies whenever a profile lists it.

Not applied when `scss` or `tailwind` applies too (`unless`).

## Dev tools
`stylelint`, `stylelint-config-recommended`: append them to the profile's dev tools command (`references/init.md`).

## Files to copy
| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/stylelint.config.mjs` | `stylelint.config.mjs` | `.stylelintrc`, `.stylelintrc.*`, `stylelint.config.*` | | copy |

## Checks
Extra linter, after the profile's own steps. `{files}` = the changed files whose extension is `.css`.

| step | command | scope |
|---|---|---|
| lint | `npx stylelint {files}` | changed files |

Not on the card: lint fix `npx stylelint --fix {files}`.
