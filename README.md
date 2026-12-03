<div align="center">

# house-rules

**Make coding agents write code the way your project expects.**

*From one developer to another: vibe-code all you want, just keep it readable.*

Look at what exists before writing · reuse instead of rewriting · put each thing where the project's map says · leave formatting and linting to the project's own tools.

![version](https://img.shields.io/badge/version-0.2.2-blue)
![runtime](https://img.shields.io/badge/runtime-none%20(text%20only)-brightgreen)
![license](https://img.shields.io/badge/license-Apache--2.0-green)

<img alt="Claude Code" src="https://img.shields.io/badge/Claude_Code-supported-D97757?style=for-the-badge&logo=claude&logoColor=white&labelColor=1a1a1a" height="28">
<img alt="Codex" src="https://img.shields.io/badge/Codex-supported-10A37F?style=for-the-badge&logo=gnometerminal&logoColor=white&labelColor=1a1a1a" height="28">
<img alt="OpenCode" src="https://img.shields.io/badge/OpenCode-supported-6B7280?style=for-the-badge&logo=opencode&logoColor=white&labelColor=1a1a1a" height="28">

</div>

> **Early development (0.2.x).** It works on the projects we tested, but rules and file formats can still change between versions; `update` brings a project up to date. Bug reports and feedback are welcome in the issues.

It is a method, not a set of tastes. SCSS or Tailwind, tests or not, Redux or not: those come from the project or from your own profile.

It is text only: Markdown, tool config files and code templates. There is no program to install, no hook and no plugin. The agent does every step by following the files in `skills/house-rules/`.

## Quick start
```sh
npx skills add emaprovenzano/house-rules -g
```
Then, in a project, ask the agent:
> Set up house-rules in this project.

It shows the plan and asks before writing anything. Use `-a claude-code` (or `codex`, `opencode`) to pick the agents; from a local clone, `npx skills add <path to this folder>`.

## One global rule (recommended)
Ask the agent once per machine:
> /house-rules global

It adds a short rule to each agent's global instructions (`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`; OpenCode reads the Claude file), between markers, after showing you the plan. Without it, an agent started in a folder above the repository may never see the card: in our test Codex found it only by chance. `/house-rules global --remove` takes it out.

## Agents
Tested on a FastAPI backend plus a React frontend (the official full-stack template), each prompt in a new session: Claude Code with Haiku, Codex, OpenCode with DeepSeek flash.

| | Claude Code | Codex | OpenCode |
|---|:---:|:---:|:---:|
| Reads the card of the part before writing | ✅ | ✅ | ✅ |
| Runs the card's checks before saying done, unprompted | ✅ | ✅ | ✅ |
| Fixes what the checks report, never "done" with open errors | ✅ | ✅ | ✅ |
| Updates every caller when a function changes | ✅ | ✅ | ✅ |
| `init` done by the agent (plan, questions, files, card) | ✅ | not tested yet | not tested yet |

Agents read the card of the folder they start in; OpenCode also loads it when it opens a file in a part, Codex does not. The global rule covers both cases. The skill itself is needed only for `init`, `update`, `analyze`, `global` and reviews.

## Use
| Mode | What it does |
|---|---|
| `init` | Sets up a project. The agent finds the stack (in each part of a repository with several stacks), shows the plan with the evidence, asks what it needs (agents, tools to install, a conflicting formatter such as Biome), and writes only after you confirm. On a project with existing code it records where the layout differs from the profile, so new code follows the existing layout; a refactoring plan is only offered. `init --like <your profile>` takes your naming and folder split from a profile of yours for another stack (your React layout in a first Astro project); what the framework owns, such as routing and reserved folders, stays as its profile says. |
| `apply` | The default for every coding task: find what exists, reuse or extend it, create only what is missing, in the place the Map gives; run the card's checks before saying done. |
| `update` | After the skill or your profile changed: the agent compares what it would write with what is in the project, shows the differences, keeps files you edited by hand, and writes only after you confirm. `update --all <folder>` lists every project set up under a folder (version, branch, uncommitted changes) and updates them one at a time, each with its own OK. |
| `analyze <path>` | Reads a repo you wrote and turns your conventions into a profile of your own, saved in `~/.house-rules/profiles/<id>/` after you confirm it. It reads code, so it costs tokens. |

## What `init` writes in a project
- `.house-rules/`: the principles, the chosen profile and add-ons, the review checklist, `deviations.md` (the project's own exceptions, never overwritten) and the profile's starting templates.
- The profile's tool configs, only where the project has none: an existing config always wins.
- A short card in `CLAUDE.md` (Claude Code) and / or `AGENTS.md` (Codex, OpenCode and other agents): what goes where, the rules most often broken, and the check commands for this project (for example one `tsc --noEmit -p` per tsconfig). The marker `<!-- house-rules:start profile=<id> version=<x.y.z> -->` records the profile and the version.
- **A repository with several stacks** (`backend/` + `frontend/`, `apps/*`): each part gets its own `.house-rules/` and card; the root card points to them.

Files are copied into the project so the rules work for anyone who clones it, in CI and in cloud sessions, without the skill installed.

## Profiles
| Profile | Stack | Format | Lint | Types | Layer imports |
|---|---|---|---|---|---|
| `react` | React + TypeScript + Vite | Prettier | oxlint | tsc | checked (oxlint) |
| `next` | Next.js (App Router) | Prettier | ESLint | tsc | review |
| `astro` | Astro | Prettier | ESLint | astro check | review |
| `fastapi` | FastAPI + SQLAlchemy + Pydantic | ruff format | ruff | mypy | checked (import-linter) |
| `express` | Express + TypeScript | Prettier | oxlint | tsc | checked (oxlint) |
| `spring` | Spring Boot + Maven | Spotless | Checkstyle | `mvn compile` | checked (Checkstyle, Modulith) |

"Checked" means a tool reports a wrong import; "review" means it is an item of the review checklist. `react`, `fastapi` and `astro` were tested live; `next`, `express` and `spring` were ported from the same rules but not run on a real project yet.

**Add-ons**, applied when the project uses them: `css`, `scss`, `tailwind` (stylelint, Tailwind class order) and `react-core` (components, hooks and state, shared by `react`, `next` and React islands in `astro`).

A profile is a folder with `PROFILE.md` (the rules), `CARD.md` (the short card), `SETUP.md` (detection, commands, files to copy), `files/` (config files) and optionally `templates/`. Format: `skills/house-rules/references/profile-contract.md`.

## Your own profiles
Profiles in `~/.house-rules/profiles/<id>/`, in the same format, take precedence over the published ones for the same stack. `analyze` writes them.

## Limits
- **Nothing forces the checks.** The agent runs them because the card says so; in the tests above every agent did, every time. Pre-commit and CI are the backstop: `skills/house-rules/references/checks.md` shows how to run the same commands there.
- `init` and `update` are done by the agent, so two runs can differ in wording; the card text itself is copied word for word from the profile.
- The checks need the project's tools installed. `init` lists the missing ones and installs them only with your OK; a check that cannot run is reported, never counted as passed.
- An agent may load the whole skill on a task where the card is enough: it works, at the cost of extra tokens.
- **A stack without a profile** gets the principles and `analyze`, with no checks.
- Rules shape what the agent writes; they do not guarantee it.

## What is where
- `skills/house-rules/SKILL.md`: the entry point.
- `skills/house-rules/references/`: one file per mode, the principles, the review checklist, the profile contract, `checks.md`.
- `skills/house-rules/profiles/`, `addons/`: the stacks.
- `skills/house-rules/templates/`: sections for task specs and a prompt for delegating to another agent.

## Credits
Some ideas, rewritten in this project's own words, come from [andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) (thinking before coding, simplicity, surgical changes, verified goals) and [ponytail](https://github.com/DietrichGebert/ponytail) (trying cheaper answers before new code, marking deliberate limits, the review report). Both are MIT licensed.

## License
Apache-2.0. See `LICENSE` and `NOTICE`.
