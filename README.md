<div align="center">

# house-rules

**Make coding agents write code the way your project expects.**

*From one developer to another: vibe-code all you want, just keep it readable.*

Look at what exists before writing · reuse instead of rewriting · put each thing where the map says · leave formatting and linting to your own tools.

![version](https://img.shields.io/badge/version-0.2.6-blue)
![runtime](https://img.shields.io/badge/runtime-none%20(text%20only)-brightgreen)
![license](https://img.shields.io/badge/license-Apache--2.0-green)

<img alt="Claude Code" src="https://img.shields.io/badge/Claude_Code-supported-D97757?style=for-the-badge&logo=claude&logoColor=white&labelColor=1a1a1a" height="28">
<img alt="Codex" src="https://img.shields.io/badge/Codex-supported-10A37F?style=for-the-badge&logo=gnometerminal&logoColor=white&labelColor=1a1a1a" height="28">
<img alt="OpenCode" src="https://img.shields.io/badge/OpenCode-supported-6B7280?style=for-the-badge&logo=opencode&logoColor=white&labelColor=1a1a1a" height="28">

</div>

Coding agents duplicate helpers that already exist, invent parallel folders, and declare "done" with open type or lint errors.

**house-rules** gives each repo a short, stack-specific rule card plus real linter and typecheck commands — copied directly into the project so it works for teammates, CI, and cloud sessions without the skill installed. It is **text only** (Markdown, tool configs, code templates): no program, no hook, no plugin.

## Quick start

```sh
npx skills add emaprovenzano/house-rules -g
```

> **About the security warning.** The installer may show a *Medium* risk from Snyk and preselect "No". It flags two things this skill does on purpose:
> - **It changes your setup:** `init`, `update` and `global` write config and instruction files, and `init` can install dev tools. Each one shows its plan and waits for your OK.
> - **It reads third-party docs:** the Next.js card points the agent to the documentation shipped inside the `next` package.
>
> The skill is text only, so you can read all of it before installing. [See the full report](https://skills.sh/emaprovenzano/house-rules/house-rules/security/snyk).

Then, in your project, tell the agent:

> Set up house-rules in this project.

It detects your stack, shows the full plan with evidence, asks before touching anything, and never overwrites an existing config. Use `-a claude-code` (or `codex`, `opencode`) to pick specific agents, or `npx skills add <path>` from a local clone.

**Recommended once per machine:** run `/house-rules global` so agents started in a parent folder still load the project's card (`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`; OpenCode reads the Claude file). Remove anytime with `/house-rules global --remove`.

## What `init` writes in a project

```text
your-repo/
├── CLAUDE.md / AGENTS.md        # short card: folder map, top rules, one-liner Checks
├── .house-rules/
│   ├── principles.md            # universal clean-code principles
│   ├── profile.md               # full stack rules (+ addons/*.md, templates/)
│   ├── checklist.md             # structured diff-review checklist
│   └── deviations.md            # your project's exceptions (never overwritten)
└── .prettierrc / oxlint / ...   # tool configs, only where the project has none
```

In multi-stack repos (`backend/` + `frontend/`, `apps/*`), each part gets its own `.house-rules/` and card, and the root card points to them.

<details>
<summary>See what a generated card looks like (React)</summary>

```markdown
<!-- house-rules:start profile=react version=0.2.6 -->
## Code rules (house-rules, profile `react`)
Where things go:
| What | Where |
|---|---|
| Generic component / form control / shell | `src/components/ui/` · `form/` · `layout/` |
| Component of one domain | `src/components/<domain>/` (same name as its feature) |
| Route / page | `src/app/routes/` |
| Feature logic: api, hooks, state, types, helpers | `src/features/<feature>/{api,hooks,stores,types,utils}/` |
| Logic or types used by several features, backend types | `src/hooks/`, `src/types/`, `src/utils/`, `src/lib/` |

Imports: shared → features → domain components → app. A feature never imports another feature or any component; a domain component takes logic only from its own feature but may use any component. From a parent folder import with `@/`, never `../`.

Before writing:
- Look in `src/components/` and the shared folders for something to reuse; extend it before creating a new one.
- Ask before adding a folder, pattern or dependency not listed here.
- Before changing what a function takes, returns or does, find its callers, tests and fixtures and update them in the same task.

Checks: run this as one shell command, once, after your last edit (omit any file-scoped step with no matching changed files); if it reports something, fix it and run the whole command again; if a check cannot run, say so to the user: `rc=0; npx oxlint --quiet <changed .ts .tsx files> || rc=1; npx tsc --noEmit --incremental false --pretty false -p tsconfig.app.json || rc=1; npx prettier --write <changed .ts .tsx files> || rc=1; exit $rc`.
<!-- house-rules:end -->
```

</details>

## Why it works differently

- **Not a set of tastes.** SCSS vs Tailwind, Redux vs Zustand, tests yes/no — those come from your project or your own profile, not from us.
- **Built for existing codebases.** `init` records where your layout differs from the profile in `deviations.md` and on the card, so new code follows your current structure; refactoring is only offered on request.
- **Carry your style across stacks.** Run `analyze <path>` on a repo you wrote to save your own profile in `~/.house-rules/profiles/<id>/`, then reuse its naming and folder split on a different stack with `init --like <profile>` (e.g. your React layout inside a first Astro project; framework-owned conventions still win).
- **Token-light by design.** Normal coding tasks read only the short card. The skill itself is loaded only for `init`, `update`, `analyze`, `global`, or a review.

## Modes

| Mode | What it does |
|---|---|
| `init` | Detects the stack (per part in multi-stack repos), shows the plan, asks what it needs (agents, tools, conflicting formatter like Biome), and writes after your OK. |
| `init --like <profile>` | Applies your naming and folder split from a user profile of another stack as project deviations, while keeping the target framework's own rules. |
| `apply` | Default for every coding task: check what exists, reuse or extend it, place new code by the Map, and run the card's checks before saying done. |
| `update` | Diffs `.house-rules/*` and the card against the new version, preserves hand-edited files, and updates after your OK. |
| `update --all <folder>` | Lists every project under a folder (version, branch, uncommitted changes), skips dirty repos, and updates the rest one at a time with individual confirmation. |
| `analyze <path>` | Reads a repo you wrote (costs tokens) and turns your conventions into a personal profile in `~/.house-rules/profiles/<id>/`. |
| `global` | Adds (or removes with `--remove`) the one-line global instruction that makes agents find the nearest card even from a parent folder. |

## Tested on real agents

Tested on a FastAPI backend + React frontend (the official full-stack template), each prompt in a fresh session — including small, fast models (**Claude Code with Haiku**, **Codex**, **OpenCode with DeepSeek flash**):

| | Claude Code | Codex | OpenCode |
|---|:---:|:---:|:---:|
| Reads the card of the part before writing | ✅ | ✅ | ✅ |
| Runs the card's checks before saying done, unprompted | ✅ | ✅ | ✅ |
| Fixes what the checks report, never "done" with open errors | ✅ | ✅ | ✅ |
| Updates every caller when a function changes | ✅ | ✅ | ✅ |
| `init` done by the agent (plan, questions, files, card) | ✅ | ✅ | ✅ |

Agents read the card of the folder they start in; OpenCode also loads it when opening a file in a subfolder, Codex does not. Running `/house-rules global` covers both cases.

## Profiles and add-ons

| Profile | Stack | Format | Lint | Types | Layer imports |
|---|---|---|---|---|---|
| `react` | React + TypeScript + Vite | Prettier | oxlint | tsc | checked (oxlint) |
| `next` | Next.js (App Router) | Prettier | ESLint | tsc | review |
| `astro` | Astro | Prettier | ESLint | astro check | review |
| `fastapi` | FastAPI + SQLAlchemy + Pydantic | ruff format | ruff | mypy | checked (import-linter) |
| `express` | Express + TypeScript | Prettier | oxlint | tsc | checked (oxlint) |
| `spring` | Spring Boot + Maven | Spotless | Checkstyle | `mvn compile` | checked (Checkstyle, Modulith) |

"Checked" means a tool blocks wrong imports; "review" means it is verified in the review checklist. `react`, `fastapi`, and `astro` have been tested live on coding tasks; for `next`, `express`, and `spring` the setup and the checks have been run on sample projects (a new Next.js app, a Prisma Express example, Spring PetClinic), not yet daily coding tasks.

- **Add-ons** (applied automatically when detected): `css`, `scss`, `tailwind` (Stylelint, Tailwind class order) and `react-core` (shared by `react`, `next`, and React islands in `astro`).
- **Your own profiles:** drop a profile in `~/.house-rules/profiles/<id>/` (or generate one with `analyze`) and it takes precedence over the published one for the same stack. Format: `skills/house-rules/references/profile-contract.md`.

## Limits

> **Early development (0.2.x).** It works on the projects we tested, but rules and file formats can still change between versions (`update` brings existing projects up to date). Issues and feedback are welcome.

- **Nothing enforces the checks at runtime.** The agent runs them because the card says so (every tested agent did); pre-commit and CI are the hard backstop (`skills/house-rules/references/checks.md`).
- `init` and `update` are run by the agent, so phrasing can vary between runs; the card text itself is copied verbatim from the profile.
- Checks require the project's dev tools installed (`init` asks before installing); a check that cannot run is reported, never counted as passed.
- An agent may still load the full skill on a simple task: it works, at the cost of extra tokens.
- Stacks without a profile get the universal principles and `analyze`, without automated checks.
- Rules steer what the agent writes; they do not guarantee it.

## What is where

- `skills/house-rules/SKILL.md`: skill entry point.
- `skills/house-rules/references/`: one file per mode, universal principles, review checklist, profile contract, `checks.md`.
- `skills/house-rules/profiles/`, `addons/`: stack profiles and styling/framework add-ons.
- `skills/house-rules/templates/`: code task spec sections and an implementer delegation prompt.

## Credits & License

Some ideas, rewritten in this project's own words, come from [andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) (thinking before coding, simplicity, surgical changes, verified goals) and [ponytail](https://github.com/DietrichGebert/ponytail) (trying cheaper answers before new code, marking deliberate limits, the review report). Both are MIT licensed.

Apache-2.0 — see `LICENSE` and `NOTICE`.
