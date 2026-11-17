# Setup: tailwind

Add-on for Tailwind CSS v4. Its card line is `CARD.md`: insert it in the card just before the `Checks:` line.

## Detect
All of these hold in the folder:
- `package.json` exists and its text matches the regex `"tailwindcss"\s*:`.

## Dev tools
`stylelint`, `stylelint-config-recommended`, `prettier-plugin-tailwindcss`: append them to the profile's dev tools command (`references/init.md`).

## Files to copy
| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/stylelint.config.mjs` | `stylelint.config.mjs` | `.stylelintrc`, `.stylelintrc.*`, `stylelint.config.*` | | copy |
| (none) | Prettier config of the project | | | add plugins to existing config: `prettier-plugin-tailwindcss` |

`add plugins to existing config`: the `plugins` list of the Prettier config the project ends up with (the one the profile copies, or the one that was kept) must hold `prettier-plugin-tailwindcss`, after the profile's own plugins (for `astro`, `prettier-plugin-astro` first).

## Checks
Extra linter, after the profile's own steps. `{files}` = the changed files whose extension is `.css`.

| step | command | scope |
|---|---|---|
| lint | `npx stylelint {files}` | changed files |

Not on the card: lint fix `npx stylelint --fix {files}`.

## Notes
- Class order is part of formatting: the plugin sorts the classes when Prettier runs, so the profile's format step covers it.
