# house-rules

A skill that makes coding agents write code the way a project expects: look at what exists before writing, reuse instead of rewriting, put each thing where the project's map says, leave formatting and linting to the project's own tools.

It is a method, not a set of tastes. SCSS or Tailwind, tests or not, Redux or not: those come from the project or from your own profile.

It is text only: Markdown, tool config files and code templates. There is no program, no hook and no plugin. The agent does every step by following the files in `skills/house-rules/`.

## Install
```sh
npx skills add emaprovenzano/house-rules
```
Or from a local clone: `npx skills add <path to this folder>`. Use `-g` to install for your user, and `-a claude-code` (or `codex`, `opencode`) to pick the agent.

## Use
Ask the agent in the project:

| Mode | What it does |
|---|---|
| `init` | Sets up a project. The agent finds the stack (in each part of a repository with several stacks), shows the plan, and writes only after you confirm: a `.house-rules/` folder (principles, the profile, review checklist, `deviations.md`, starting templates), the profile's config files where the project has none, and a short card in `CLAUDE.md` / `AGENTS.md`. On a project with existing code it records where the layout differs from the profile (new code follows the existing layout) and offers a refactoring plan only as an option. |
| `apply` | The default for every coding task: find what exists, reuse or extend it, create only what is missing, in the place the Map gives; run the card's checks before saying done. |
| `update` | After the skill or your profile changed: the agent compares what it would write with what is in the project, shows the differences, keeps files you edited by hand, and writes only after you confirm. |
| `analyze <path>` | Reads a repo you wrote and turns your conventions into a profile of your own, saved in `~/.house-rules/profiles/<id>/` after you confirm it. It reads code, so it costs tokens. |

The card lists the check commands (format, lint, typecheck, import boundaries). The agent runs them before it finishes; if one cannot run, it says so. Nothing forces it to: pre-commit and CI are the backstop (`skills/house-rules/references/checks.md`).

## Profiles
| Profile | Stack | Format | Lint | Types | Layer imports |
|---|---|---|---|---|---|
| `react` | React + TypeScript + Vite | Prettier | oxlint | tsc | oxlint |
| `next` | Next.js (App Router) | Prettier | ESLint | tsc | review |
| `astro` | Astro | Prettier | ESLint | astro check | review |
| `fastapi` | FastAPI + SQLAlchemy + Pydantic | ruff format | ruff | mypy | import-linter |
| `express` | Express + TypeScript | Prettier | oxlint | tsc | oxlint |
| `spring` | Spring Boot + Maven | Spotless | Checkstyle | `mvn compile` | Checkstyle, Spring Modulith |

"Review" means no tool decides it: it is an item of the review checklist.

Add-ons, applied when the project uses them: `css`, `scss`, `tailwind` (stylelint, Tailwind class order) and `react-core` (components, hooks and state, shared by `react`, `next` and React islands in `astro`).

A profile is a folder with `PROFILE.md` (the rules), `CARD.md` (the short card), `SETUP.md` (detection, commands, files to copy), `files/` (config files) and optionally `templates/`. Format: `skills/house-rules/references/profile-contract.md`.

## Your own profiles
Profiles in `~/.house-rules/profiles/<id>/`, in the same format, take precedence over the published ones for the same stack. `analyze` writes them.

## What is where
- `skills/house-rules/SKILL.md`: the entry point.
- `skills/house-rules/references/`: one file per mode, the principles, the review checklist, the profile contract, `checks.md`.
- `skills/house-rules/profiles/`, `addons/`: the stacks.
- `skills/house-rules/templates/`: sections for task specs and a prompt for delegating to another agent.

## License
Apache-2.0.
