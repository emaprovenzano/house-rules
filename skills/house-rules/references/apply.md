# apply — writing code

The default mode, for every coding task. The project's `CLAUDE.md` / `AGENTS.md` holds the house-rules card (the profile's `CARD.md`): for most tasks it is all you need. Open `.house-rules/principles.md`, `.house-rules/profile.md`, `.house-rules/addons/<id>.md` or `.house-rules/deviations.md` only when the card does not cover the case, for a review, or when the user asks. Read each at most once per task.

## 1. Before creating anything
1. Say what the task needs: which kinds of things (component, hook, type, route, service…) and where the profile's Map puts each one (CORE-REUSE-04).
2. Look for what already exists, by name and by behaviour, starting from the shared places in the Map. If the project has a code graph (`graphify-out/graph.json`), query it first (`graphify query "<what you need>"`) and confirm in the file, since the graph can be out of date. Read only the files that can be reused or that the change touches (CORE-REUSE-01).
3. Reuse, extend or create, in that order (CORE-REUSE-02). Something more than one feature will use goes in the shared place, even if only one feature needs it today (CORE-REUSE-03).
4. If the Map has no place for something, or the task needs a new folder or pattern, ask before writing (CORE-ASK-01).

## 2. While writing
- Follow the profile's Layers, Naming and Patterns; the project's `## Choices` (styling, state, tests) win over the profile's defaults.
- New UI uses the app's existing components and design tokens (CORE-UI-01).
- A type shared with another side (backend, client) lives where the profile's Contracts section says; change both sides together (CORE-CONTRACT-02).
- Touch only what the task needs (CORE-CHANGE-01). Read, create and edit files with the file tools, not with shell commands.
- Leave layout to the formatter (CORE-FORMAT-01).

## 3. Before saying done
- Run the card's `Checks:` command once, as one shell command, after your last edit, only on the code files you changed (lint, typecheck and boundaries first, the format fix last, preserving a non-zero exit code if any step fails). Omit any file-scoped step whose changed-files list for its extensions is empty rather than invoking it with zero files. Fix what it reports and run the whole command again only if you changed something. Write new code in the formatter's style (its config file) so the format fix has little to change; after it, re-read a file before editing it again.
- If a command cannot run (tool missing, crash), say so to the user and do not say the checks passed.
- A change to what wires the app together (router, entry file, root component, app factory, dependency setup) is checked by running the app: the end-to-end tests, or opening it in a browser or calling it. Unit tests often build their own router or app and stay green when the real one is broken.
- Re-read the card's "Before writing" and "While writing" lines against the files you created or changed. The full `## Review checklist` is for reviews, not for every task.

## 4. Report
Short, in this order:
1. What changed, one line per file (created / edited / moved).
2. What was reused, and anything new that could not reuse an existing piece, with the reason (CORE-REUSE-02).
3. Problems noticed outside the task, not fixed (CORE-ONCE-03, CORE-CHANGE-02).
4. What could not be run or verified (CORE-DONE-02).
