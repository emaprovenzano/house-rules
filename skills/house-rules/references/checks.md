# Checks

The commands in a profile's `SETUP.md` (`## Checks`) are plain tool commands. The agent runs them before it says it is done (`references/apply.md`, section 3). Nothing makes it run them, and a command that cannot start (tool missing, crash) proves nothing. If the user wants the checks to run whatever the agent does, run the same commands in pre-commit and in CI. They decide nothing about the model and cost no tokens.

## Which commands, where
| Where | Format | Lint | Typecheck | Boundaries |
|---|---|---|---|---|
| Pre-commit | the check command (`format check`, second table of `## Checks`) on the staged files | the `lint` command on the staged files | the `typecheck` command, whole project | the `boundaries` command, whole project |
| CI | the `format check` command on the whole project: the folder the profile's `format all` command names instead of `{files}` (`npx prettier --check src`, with generated files in `.prettierignore`; `uv run ruff format --check <package>`); Maven: `spotless:check` without `-DspotlessFiles` | the `lint` command on the whole project | the same | the same |

- `{files}` = the staged files, with the extensions of `## Checks`.
- Run the `format check` form (`prettier --check`, `ruff format --check`, `spotless:check`), not the fix form: a hook that changes files while committing surprises people.
- The extra linters of the add-ons (stylelint) follow the same rule, on their own extensions.
- The `typecheck` and `boundaries` commands look at the whole project: run them once, not per file.

## Setting it up
Write nothing unless the user asks. Then show what you would add (a pre-commit hook, a CI step) and write it only after their OK. Use the project's own mechanism if it has one (`.pre-commit-config.yaml`, `husky`, `lint-staged`, the CI service it already uses); do not add a tool just for this.

A step in a project's own CI that fails is the last layer: the card's `Checks:` line is a request to the agent, not a guarantee.
