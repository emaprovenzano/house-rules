# Setup: scss

Add-on for SCSS with Dart Sass (`sass` or `sass-embedded`). Its card line is `CARD.md`: insert it in the card just before the `Checks:` line.

## Detect
All of these hold in the folder:
- `package.json` exists and its text matches the regex `"sass(-embedded)?"\s*:`.

## Dev tools
`stylelint`, `stylelint-config-recommended-scss`: append them to the profile's dev tools command (`references/init.md`).

## Files to copy
| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/stylelint.config.mjs` | `stylelint.config.mjs` | `.stylelintrc`, `.stylelintrc.*`, `stylelint.config.*` | | copy |

## Checks
Extra linter, after the profile's own steps. `{files}` = the changed files whose extension is `.scss`.

| step | command | scope |
|---|---|---|
| lint | `npx stylelint {files}` | changed files |

Not on the card: lint fix `npx stylelint --fix {files}`.
