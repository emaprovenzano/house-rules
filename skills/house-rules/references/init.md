# init — setting up a project

There is no setup program: you do every step below, following these files. The result is the same each time: the `.house-rules/` folder, a card in `CLAUDE.md` and / or `AGENTS.md`, and the profile's config files. Show the plan first, and write nothing before the user's OK.

Write and edit files with your file tools (write, edit, apply patch), one file per call. Copying a file as it is may use `cp`. Never compose a file in the shell (`cat > file`, heredocs, `echo >`, `cat >>`, `sed -i`, a script that writes it), and never run a command that waits on standard input: it can hang the session. A file built from pieces of other files (`checklist.md`, a template with a changed line, the card): read the pieces, then write the whole file with one write call. To add the card to an existing `CLAUDE.md` / `AGENTS.md`, edit that file: the card goes after its last line.

`<skill>` is the folder of this skill: profiles in `<skill>/profiles/<id>/`, add-ons in `<skill>/addons/<id>/`. The version written in the card marker is `0.2.2`.

## Steps

### 1. Find the parts
A part is a folder with one stack and its own rules.
1. Try the project root: the first profile whose `## Detect` (in its `SETUP.md`) holds. Profiles are tried in this order: your user profiles in `~/.house-rules/profiles/<id>/` (alphabetical), then the published ones (alphabetical). If one matches, the root is the only part.
2. Otherwise look in the sub-folders, at most four levels deep (`backend/` is level 1, `apps/web/` level 2). Never enter hidden folders (names starting with `.`) or `node_modules`, `dist`, `build`, `target`, `out`, `coverage`, `venv`, `env`, `__pycache__`, `vendor`. A folder is a candidate when it holds one of `package.json`, `pyproject.toml`, `requirements.txt`, `pom.xml`, `build.gradle`, `build.gradle.kts`. For a candidate, try the profiles in the same order: if one matches, the folder is a part and you do not look inside it; if none matches, look inside it (a workspace root). List the parts outermost first, sorted by name.
3. Show the evidence for each part, one line (the detect decides the profile; `<N>` is only evidence, and is `0` in a new project): `<path>/ -> <profile> (user|published): detect of <profile> holds; <N> file(s) import <module>`. `<module>` is the one named in the profile's `SETUP.md`. `<N>` = the number of source files in the part (`.py .ts .tsx .js .jsx .mjs .astro .java .kt`, outside the folders above) that import it. Count with, run from the part's folder (`<module>` with `.` written `\.`):
   ```
   grep -rlE --include='*.py' --include='*.ts' --include='*.tsx' --include='*.js' --include='*.jsx' --include='*.mjs' --include='*.astro' --include='*.java' --include='*.kt' --exclude-dir='.[!.]*' --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=build --exclude-dir=target --exclude-dir=out --exclude-dir=coverage --exclude-dir=venv --exclude-dir=env --exclude-dir=__pycache__ --exclude-dir=vendor -e "^[[:space:]]*(from|import)[[:space:]]+<module>\b" -e "from[[:space:]]+['\"]<module>(/[^'\"]*)?['\"]" -e "require\([[:space:]]*['\"]<module>['\"]" . | wc -l
   ```
4. A candidate whose dependencies match a profile but with `<N>` = 0 is not a part: name it and say `Skipped <path>/: its dependencies match <profile> but no source file imports <module>`, so the user can add it. The user can also name a folder and a profile themselves (`backend` is `fastapi`): then use them.
5. No part at all: say "No profile matches this project", and ask the user for a profile, or to write one (`references/profile-contract.md`).

Each part is set up on its own: its own `.house-rules/` and its own card.

### 2. Choose profile, variant and add-ons for each part
1. Profile: the one that matched in step 1, or the one the user named. A user profile wins over a published one.
2. Variant: in the profile's `SETUP.md`, `## Variants`: the first whose condition holds in the part's folder. It replaces what its section says (dev tools command, commands, files to copy); the rest of the profile stays. No variant holds: the profile's own commands and files.
3. Code root `{package}` / `{{PACKAGE}}`: `app` if the part has an `app/` folder; otherwise, if it has `src/`, the single sub-folder of `src/` that holds an `__init__.py` (written `src/<name>`), or `src` when there is not exactly one; otherwise `app`. Nothing is renamed.
4. Add-ons, from the profile's `## Add-ons`: the always-included ones; then each listed one whose `## Detect` holds in the part (no condition = it holds). Then drop every add-on that yields to another one that applies (`css` yields to `scss` and `tailwind`).
5. Dev tools command: the profile's (or variant's) command; if add-ons apply, append their tools after it, each tool once, in add-on order (a profile without a command starts from `npm install -D`). For example, `react` with `scss`: `npm install -D prettier typescript oxlint stylelint stylelint-config-recommended-scss`.
6. Check commands: the rows of the profile's `## Checks` (the variant's lint commands if it has any), then each add-on's extra linter, with `{package}` replaced by the code root.
7. Your structure from another stack: if the user wrote `init --like <id>`, or the part takes a published profile and you have a user profile of another stack, follow step 9.

### 3. Show the plan
Before showing it, read every file it depends on: the `SETUP.md` of the profile and of each add-on that applies, and the part's existing configs. The plan must be complete: no "not read yet", no tool left out. Before writing anything, show for each part one line per file, then the layout differences (step 8), then the rules taken from another profile (step 9), then the dev tools line. Verbs:
- `write <path>`: the file does not exist, or is one of the files house-rules writes (they are rewritten each time).
- `keep <path> (existing config wins)`: one of the `skip if exists` globs of the file's row matches a file of the part. Name that file. If it holds exactly what would be written, say `(already the house-rules version)`. A kept config does not enforce the profile's rules it does not cover: name them, from the profile's `## Gates` table. A kept Prettier config that lacks a plugin the profile or an add-on needs: add `Add to its plugins: <names>`.
- `append <path> (<tables>)`: the row's `how` is `append missing tables` and the target lacks those tables. If it has them all: `keep <path> (tables already present)`.
- `ASK replace <path>`: no `skip if exists` match, but a file in the row's `replaces` exists (`<path>` is that file, for example `ASK replace .oxlintrc.json (with oxlint.config.ts)`). When no file in `replaces` exists, the row is a plain `write`. Ask. With the user's OK: `remove <path> (replaced by <target>)` and `write <target>`. Without it: `skip`.
- `ASK add <path> (to <eslint config>)`: the row's `how` is `add to the existing ESLint config (ask first)`: `<path>` is the row's `target`. Ask. Without the user's OK: `skip`.
- `skip <path>`: something you did not do because the user declined it.

The files, in this order: `.house-rules/principles.md`, `.house-rules/profile.md`, `.house-rules/addons/<id>.md` for each add-on, `.house-rules/templates/<path>` for each file in the profile's `templates/`, `.house-rules/checklist.md`, `.house-rules/deviations.md` (`keep` if it exists, else `write`), the rows of `## Files to copy` (profile, then add-ons), then the card file(s).

Then:
- `Dev tools missing: <command>`, when something is missing. The tools are the words of the command after its first three words (`npm install -D`, `uv add --dev`), without options, each with a trailing `@<version>` removed (`@eslint/js@9` is `@eslint/js`). Check that each one is **installed**, not only named in a file, from the part's folder:
  - npm: the file `node_modules/<name>/package.json` exists in the part or in a parent folder up to the repository root (a workspace).
  - uv: `uv pip show <name>` exits 0 (it reads the project's `.venv`). Without uv: `python3 -m pip show <name>` in the project's environment.
  - A tool that is in `package.json` / `pyproject.toml` but not installed: say `Dev tools declared but not installed: run npm install` (or `uv sync`), and keep it in the missing list until it is installed. A part with no `node_modules` (npm) or no `.venv` (uv) at all always gets this line.
  For tools no single command installs (Maven), the names listed in `## Dev tools` of `SETUP.md` are looked for in `pom.xml`.
- `ASK Biome`, when the part has `biome.json` or `biome.jsonc` and the profile copies a Prettier, oxlint or ESLint config: Biome already formats and lints these files, and two formatters on the same files undo each other. Ask the user: (a) keep Biome: skip the Prettier, oxlint and ESLint rows of `## Files to copy`, drop those tools from the dev tools command, and use `npx biome check --write {files}` as format fix (it formats, sorts imports and applies safe fixes, as the project's own `biome check` expects) and `npx biome lint {files}` as lint on the card (the typecheck stays); or (b) install the profile's tools anyway and remove Biome themselves. Write the answer in `deviations.md`.
- `Format the existing code once, after the install, in its own commit: <format all command>`, when the profile has one in `## Checks` (not on the card). It is part of the plan, not a separate question: every later task then starts from formatted code, and the formatter only touches the lines the agent writes.
- `ASK like <id>: take your naming and folder split from your profile <id>?`, as step 9 says.

Example:
```
Profile: react (published, variant default, code root src) from <skill>/profiles/react
  write  .house-rules/principles.md
  write  .house-rules/profile.md
  write  .house-rules/addons/react-core.md
  write  .house-rules/checklist.md
  write  .house-rules/deviations.md
  keep   .prettierrc (existing config wins; house-rules `files/.prettierrc` not installed)
  ASK replace .oxlintrc.json (replace with oxlint.config.ts?)
  write  CLAUDE.md (house-rules card block)
Dev tools missing: stylelint. Run: npm install -D prettier typescript oxlint stylelint
Format the existing code once, after the install, in its own commit: npx prettier --write "src/**/*.{ts,tsx}"
```
Wait for the user's OK. In the same message ask which agents use the project (step 5) and, when dev tools are missing, whether to install them now (step 7): the user answers all of it at once.

### 4. Write the files
For each part, in its folder:
1. `.house-rules/principles.md`: a copy of `<skill>/references/principles.md`.
2. `.house-rules/profile.md`: a copy of the profile's `PROFILE.md`.
3. `.house-rules/addons/<id>.md`: a copy of each add-on's `ADDON.md`.
4. `.house-rules/templates/<path>`: a copy of each file under the profile's `templates/`, at the same relative path, with only the line changes the profile's `SETUP.md` lists under `## Templates` for the add-ons that apply.
5. `.house-rules/checklist.md`: the text of `<skill>/references/review-checklist.md` without trailing blank lines; then a blank line, `## Profile`, a blank line, and the lines of the `## Review checklist` section of `PROFILE.md` (after its heading, up to the next `## ` heading or the end, without trailing blank lines); then, for each add-on in order, a blank line, `## Add-on <id>`, a blank line, and the lines of the `## Review checklist` section of its `ADDON.md` in the same way. When `deviations.md` has lines (step 4.6), add a blank line and `Where .house-rules/deviations.md changes a rule, the deviation wins over the line here.` The file ends with one newline.
6. `.house-rules/deviations.md`, only if it does not exist: `# Deviations`, a blank line, then, each group only when it has lines: `Existing layout differs from the profile:` with the lines of step 8, and `Taken from <id>:` with the lines of step 9, one line each, a blank line between groups. Only when both groups are empty, the single line `none`; never write `none` next to other lines. If the file exists, add the step 8 and step 9 lines it does not have yet under their group, remove a `none` line, and keep the rest.
7. The rows of `## Files to copy` of the profile, then of each add-on, following the columns:
   - `copy`: write the file at `target` with the content of `source`, unless `skip if exists` matches (then `keep`) or `replaces` applies (`ASK replace`, above). Parent folders are created. A target with no `skip if exists` is written every time.
   - `append missing tables`: for each TOML table header of the source (a line `[name]`), append the table, with its lines, to the end of the target (after a blank line) when the target has no `[name]` line; create the target if missing. Never change a table the target has.
   - A source marked `(generated ...)`: the text the profile's `SETUP.md` tells you to write, appended as for `append missing tables` (its table is `[tool.importlinter]` for `fastapi`).
   - `add to the existing ESLint config (ask first)`: with the user's OK (step 3), write the file at `target` as for `copy`, then edit the project's `eslint.config.*` as the profile's `SETUP.md` says (an import line and one element at the end of the exported array); the rest of that config is not touched. When the part has no `eslint.config.*`, write `eslint.config.js` with only the snippet of `SETUP.md`. Without the OK write neither, and say that the rules the file enforces are not checked.
   - `add plugins to existing config`: the Prettier config the project ends up with (the copied one, or the kept one) must list the plugins in `plugins`: the profile's first, then the add-ons', each once. When you copy, write the source as JSON with that `plugins` array; without plugins, copy it unchanged. A kept config is not edited: say which plugins to add.
   - Two add-ons that copy the same target (`scss` and `tailwind`): write it once, from the add-on listed later in the profile.
8. Maven (`spring`): `## Dev tools` of its `SETUP.md` says what to show; do not edit `pom.xml` unless the user asks.

Never overwrite an existing config. Replace a file in `replaces` only with the user's OK. Existing files that house-rules wrote earlier (`principles.md`, `profile.md`, `checklist.md`, the add-on and template files) are rewritten; `deviations.md` and every config are not.

### 5. Write the card
Ask which agents the user works with: Claude Code reads `CLAUDE.md`; Codex and OpenCode read `AGENTS.md`. Default: both files. Write the same card block in each file, in each part.

The block is these lines, in this order:
1. `<!-- house-rules:start profile=<id> version=0.2.2 -->`, with the profile's id.
2. The card text: the profile's `CARD.md` without its first line, the HTML comment `<!-- ... -->` (everything up to and including the first `-->`), and without leading or trailing blank lines. **Copy it word for word.** Only these changes:
   - the card line of each add-on (`addons/<id>/CARD.md`, trimmed), in add-on order, one per line, inserted as one paragraph (blank line before and after) just before the line `Checks: {{CHECKS}}`;
   - if `deviations.md` holds any line (layout differences of step 8, lines taken by step 9, choices the user made, now or in an earlier run), the `This project:` list (steps 8.4 and 9.7) as one paragraph, after the add-on lines and just before `Checks:`. Every line other than a step 8 layout pair is `- ` followed by the `deviations.md` line copied word for word: never reworded, shortened or merged;
   - `{{PACKAGE}}` replaced by the code root;
   - `{{CHECKS}}` replaced by `run this as one shell command, once, after your last edit; if it reports something, fix it and run the whole command again; if a check cannot run, say so to the user:` followed by a space and one command in backticks: the commands of step 2.6 in this order: lint, typecheck, boundaries, add-on linters, then the format fix last, joined with ` ; ` so every check runs even when one fails; ending with a period. `{files}` is written `<changed files>` followed by the extensions of the step's `{files}` (`<changed .astro .ts .tsx .js .mjs files>`), so docs and content files are never formatted or linted. For `react`, the typecheck gives one command per tsconfig, with the real tsconfig paths. For `spring`, see its `SETUP.md`.
3. If the part has `graphify-out/graph.json`, after a blank line, this line as it is (its backticks are part of the text):
   ```
   Code graph: this project has `graphify-out/graph.json`. Before creating anything, run `graphify query "<what you need>"` to find existing pieces to reuse, then open the file to confirm (the graph can be out of date).
   ```
4. `<!-- house-rules:end -->`

If the file already has a block (a line starting with `<!-- house-rules:start` and a later `<!-- house-rules:end -->`), replace only the lines from the first to the second, inclusive; the rest of the file is not touched. If the file has no block, append it after a blank line; if the file does not exist, create it with the block.

### 6. A repository with several parts
The repository root gets a card too, in `CLAUDE.md` and / or `AGENTS.md`, listing the parts and where each part's card is:
```
<!-- house-rules:start profile=workspace version=0.2.2 -->
house-rules: this folder holds parts with their own code rules. Before changing files in a part, read its rules.
- backend/ : backend/CLAUDE.md
- frontend/ : frontend/CLAUDE.md
<!-- house-rules:end -->
```
That block is for `CLAUDE.md`. In `AGENTS.md` each row names the part's `AGENTS.md` (`- backend/ : backend/AGENTS.md`); check both files before the report. A session started inside a part reads that part's own card. Replace the block if there is one, as in step 5.

### 7. Dev tools
Show the command from the plan. Run it, in the part's folder, only with the user's OK. If the user's answer to the plan did not say, ask again before the report: never leave the install only as a next step without asking. If it fails, report the failure and the exact command to run by hand. After it ends, check again that each tool is installed, as in step 3, and say "installed" only for the ones that are; a command still running is not an install. Then run the card's format fix command on the config files you wrote in step 4 (the copies of `## Files to copy`), so they follow the project's formatter; this is not the one-time formatting. Maven plugins and test dependencies are only shown (`pom.xml` is the user's). Then run the `format all` command (code files only, never docs or content such as `.md`). Tell the user to commit what it changed on its own, before the setup commit. If the tools were not installed, say that the formatting is not done and that until it is, the formatter will rewrite whole files in later tasks.

### 8. Existing code
A project that already has source files is set up all the same: never stop or wait for a refactoring. The profile's Map and Layers apply to new code; existing code is not moved.
1. Before writing the plan (step 3), compare the part's folders with the profile's Map (the "Where things go" table of `CARD.md`) and Layers. For each kind of thing the project already keeps somewhere else, note the pair, for example `routes/pages: src/routes/ (profile: src/app/routes/)`, `domain components: src/components/<Domain>/ (profile: src/components/<domain>/)`. Only folders that exist and hold code count; do not list what the project simply does not have yet.
2. Show these pairs in the plan, under the part, as `Existing layout differs from the profile:`.
3. Write them in `.house-rules/deviations.md` (step 4.6), one line each: `<kind>: <project folder> (profile: <profile folder>)`.
4. Put them on the card too (step 5): a line `This project:` followed by one line per pair, `- <kind>: <project folder>`, so new code goes where the same kind of code already is, not into a second, parallel structure.
5. The report (step 10) ends with the offer of a structural refactoring plan, as a question (what moves, what is renamed, what is split, in steps, each behaviour-preserving and verified by the project's build and tests). Write the plan only if the user says yes.

### 9. Your structure from another stack (`--like`)
A user who has a profile of their own for one stack (`react-scss-vite`) can take its naming and folder split into a project of a stack they have no profile for (`astro`). The published profile stays the base; only the rules below are taken, as deviations. Nothing else is merged, and no new profile is written.
1. When:
   - the user wrote `init --like <id>`: `<id>` is a folder in `~/.house-rules/profiles/`. If it does not exist, say so and list the ones that do;
   - without `--like`: the part takes a published profile and `~/.house-rules/profiles/` holds profiles of other stacks. Add one plan line per such profile (at most three): `ASK like <id>: take your naming and folder split from your profile <id>?`. No answer, or no: nothing is taken.
   A part that takes a user profile skips this step.
2. Read `## Map`, `## Naming` and `## Choices` of both profiles: `<id>` (the source) and the part's profile (the target).
3. Taken from the source, when the target has the same kind of thing: names of files, folders and components; how components are split (generic, domain, app shell); how shared types, enums, pure helpers and design tokens are named and split; the styling option, if the target offers it in its own `## Choices`. A kind keeps the target's folder (shared types in Astro stay under `src/lib/`, tokens under `src/styles/`): only the names and the split inside it are taken. Use a source folder only for a kind the target has no folder for, and mark that line `new folder`.
4. Never taken: anything the target's framework reserves or its documentation prescribes, such as reserved folders, routing and route file names (in Astro the file name is the URL); state management; libraries and dependencies; the target's Layers, Protected paths, Gates and check commands. When a source rule contradicts a target rule that cites the framework's documentation, the target wins. Naming taken from the source applies to every file except the ones the framework names.
5. Go through every rule of those three sections of the source, one by one:
   - the target has the same kind and the rule is not in point 4: a taken line, in the format of `deviations.md` (`references/profile-contract.md`). It names the target rule it changes, or, for a Map entry, the target folder: `AS-CHO-04: folder names camelCase (from react-scss-vite RS-NAM-01)`, `generic component: src/components/ui/<componentName>/<ComponentName>.astro (profile: src/components/ui/; from react-scss-vite RS-MAP-02)`;
   - otherwise a not-taken line with the reason: `RS-MAP-01 pages in src/pages/<pageName>/<PageName>Page.tsx (route file names belong to Astro, AS-NAM-02)`, `RS-CHO-02 Redux and contexts (state management is never taken)`.
   When a taken rule only repeats a value already in another taken line (the tokens file name taken for both the profile's styling choice and an add-on's Map rule), add its rule ID to that line (`AS-CHO-01, SC-MAP-01: …`) instead of writing a second line.
   The plan is complete only with both lists, and only when every rule ID of those three sections of the source is in exactly one of them. List the IDs first, then check that none is missing (naming rules are easy to skip: `RS-NAM-02` file names, taken except for the files the framework names).
6. In the plan, under the part, after the layout differences: `Taken from <id>:` and `Not taken from <id>:`, one line each.
7. After the user's OK, the taken lines go in `.house-rules/deviations.md` (step 4.6) and in the card's `This project:` list (step 5), after the layout differences of step 8, one line each, `- ` followed by the line as written in `deviations.md`, so every task sees them.

Running `init` or `update` again keeps these lines: `deviations.md` is never rewritten, and the card's `This project:` list is written again from it.

### 10. Report
What was written, what was kept and why (name the rules a kept config does not cover), what needs an answer, the next steps (install the dev tools, commit the formatting separately, then the setup), and the checks that could not run.

If step 8 found layout differences, the report ends with the question of step 8.5; do not skip it.

Read the global files of `references/global.md` step 1 (search them for `house-rules:global:start`; do not assume). If none holds the marker, add one line to the report: "Run `/house-rules global` once on this machine, so agents read this card even from a parent folder." If the marker is there with an older version, say "`/house-rules global` has an update". The same line ends the `update` report.

Running the steps again on a project that was set up is safe: the house-rules files and the card are rewritten, `deviations.md` and every existing config are kept.

The check commands are also the ones for pre-commit and CI (`references/checks.md`).

## update — refreshing a project set up earlier
Use it when the skill or the profile changed.
1. Find the parts: the folders whose `CLAUDE.md` or `AGENTS.md` holds a `<!-- house-rules:start profile=<id> version=<x.y.z> -->` marker (the root, then up to four levels down, skipping the folders of step 1). The marker gives the profile and the version they were set up with. `profile=workspace` is a root card that points to parts.
2. For each part, work out what the current version would write (steps 2, 4 and 5, with the profile and variant read from the marker and the part's present state) and compare it with what is in the part: the `.house-rules/*` files and the card block. Config files from `## Files to copy` are not compared: they belong to the project.
3. Show the differences, one line per file:
   - `update`: a file house-rules wrote that the new version changes;
   - `edited`: a file that differs because someone changed it by hand (not because the skill changed). It is kept. Tell the user what differs; the usual fix is to move the change to `deviations.md`. To tell a hand edit from a skill change, read the diff: lines that the new skill version does not explain are hand edits; in a git repository, `git log -p -- <file>` shows who changed it after it was written;
   - `remove`: an `addons/<id>.md` or `templates/` file the profile or the project no longer uses;
   - the dev tools still missing, as in step 3.
   Say if you cannot tell a hand edit from a skill change, and ask the user to check the diff.
4. With the user's OK, write only the `update` and `remove` lines, and put the new version in the card marker. Tell the user to commit the update on its own.

### update --all <folder>
Every project under a folder (default: the current one), one at a time.
1. Find the projects: the `CLAUDE.md` / `AGENTS.md` files under `<folder>`, up to five levels deep, skipping the folders of step 1, that hold a `<!-- house-rules:start profile=<id> version=<x.y.z> -->` marker. Group them by git repository: one project per repository, with all its parts.
2. Show one table: project, profiles, the versions in the markers, branch, uncommitted changes (`git status --short` not empty). A project whose markers already hold the current version is `up to date`.
3. For each project that is behind, in the table's order: if it has uncommitted changes, mark it `skipped: uncommitted changes` and go on; otherwise run steps 2 to 4 above in it, with its own differences and its own OK. One OK never covers two projects.
4. End with the table again and the result for each project: `updated`, `skipped` and why, or `up to date`.
