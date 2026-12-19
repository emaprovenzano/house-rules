---
name: house-rules
description: "Use when setting up or updating project coding rules and lint gates (init, update, global); when learning conventions from an existing repo (analyze); when doing a structured code review of a diff; when writing a code task spec or a delegation prompt for another agent; or when a project's house-rules card does not cover the current coding case."
license: Apache-2.0
---

# house-rules

A method for writing code in an existing or new project: look at what exists before writing, reuse instead of rewriting, put each thing where the project's map says, stay consistent with the rest (UI, shared types), and leave formatting to the project's formatter. It does not impose tastes such as SCSS versus Tailwind or tests yes/no; those are read from the project or the user's profile.

Content has three parts: principles (universal, in `references/principles.md`), the Map (where each kind of thing goes) and the Structure (layers, naming, patterns), both from the active profile.

There is no house-rules program: every step is done by you, following these files.

## Modes

| Mode | When | Read |
|---|---|---|
| `apply` | Every coding task: before creating anything, while writing, before saying done. This is the default. | `references/apply.md` |
| `analyze <path>` | The user asks to learn their own conventions from a repo they wrote. Read-only on that repo. | `references/analyze.md` |
| `init` | Setting up a project: new (write the rules and the check commands) or existing (record where its layout differs from the profile; refactoring only on request). `init --like <user-profile>` also takes your naming and folder split from a profile of another stack. | `references/init.md` (`--like` also reads `references/like.md`) |
| `update` | Refreshing the house-rules files of a project set up earlier, after the skill or the profile changed. `update --all <folder>` does it for every project under a folder, one at a time. | `references/update.md` |
| `global` | Once per machine, on request: writes the rule that makes agents read a project's card, in each agent's global instruction file. | `references/global.md` |

## First run

When invoked on a project that has no house-rules card (no `<!-- house-rules:start` marker in its `CLAUDE.md` / `AGENTS.md`), mention once:

> This project is not set up with house-rules yet. Run `/house-rules init` to set up the standard profile for your stack (or `/house-rules analyze <path to a repo you wrote>` first to create your own profile).

## What to read

- Any coding task: the house-rules card in the project's `CLAUDE.md` / `AGENTS.md` (written by `init` from the profile's `CARD.md`); open `.house-rules/principles.md`, `profile.md` and `deviations.md` only when the card does not cover the case. Details in `references/apply.md`.
- Reviewing a diff: `.house-rules/checklist.md`, item by item, and report as its `## Reporting a review` says. If it is missing, use `references/review-checklist.md`.
- Running the checks in pre-commit or CI: `references/checks.md`.
- Writing or validating a profile: `references/profile-contract.md`.
- Writing a task spec for code: add the sections in `templates/spec-sections.md`.
- Delegating to another agent: start the prompt with `templates/implementer-prompt.md`.

## Where project files live

Everything the skill writes in a project goes in `.house-rules/`: `principles.md`, `profile.md`, `addons/<id>.md`, `deviations.md`, `checklist.md`, `templates/`. The profile and the skill version are recorded in the marker of the card: `<!-- house-rules:start profile=<id> version=<x.y.z> -->`. User profiles live in `~/.house-rules/profiles/<id>/`; published profiles in `profiles/<id>/` inside this skill.

Precedence: project deviations, then user profile, then published profile. The core principles always apply and cannot be overridden by a deviation.

Show the user what will change before writing anything in a project, and never overwrite an existing config.
