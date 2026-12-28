# update — refreshing a project set up earlier

Use this when the skill or the profile changed. The current card marker version is `0.2.6`. Part discovery, excluded folders, profile selection and file generation follow `references/init.md` (steps 1, 2, 4 and 5).

## Steps
1. Find the parts: the folders whose `CLAUDE.md` or `AGENTS.md` holds a `<!-- house-rules:start profile=<id> version=<x.y.z> -->` marker (the root, then up to four levels down, skipping the folders excluded in `references/init.md` step 1). The marker gives the profile and the version they were set up with. `profile=workspace` is a root card that points to parts.
2. For each part, work out what the current version would write (`references/init.md` steps 2, 4 and 5, with the profile and variant read from the marker and the part's present state) and compare it with what is in the part: the `.house-rules/*` files and the card block. Config files from `## Files to copy` are not compared: they belong to the project.
3. Show the differences, one line per file:
   - `update`: a file house-rules wrote that the new version changes;
   - `edited`: a file that differs because someone changed it by hand (not because the skill changed). It is kept. Tell the user what differs; the usual fix is to move the change to `deviations.md`. To tell a hand edit from a skill change, read the diff: lines that the new skill version does not explain are hand edits; in a git repository, `git log -p -- <file>` shows who changed it after it was written;
   - `remove`: an `addons/<id>.md` or `templates/` file the profile or the project no longer uses;
   - the dev tools still missing, as in `references/init.md` step 3.
   Say if you cannot tell a hand edit from a skill change, and ask the user to check the diff.
4. Ask for the user's OK. A question that was cancelled, or that cannot be asked (a non-interactive run), is not an OK, even when the tool says to continue without an answer: write nothing, show the plan and the question in the reply, and stop there. With the OK, write only the `update` and `remove` lines, and put the new version (`0.2.6`) in the card marker. Tell the user to commit the update on its own.
5. End the report with the global-rule check: read the global files listed in `references/global.md` step 1 (search them for `house-rules:global:start`; do not assume). If none holds the marker, add: "Run `/house-rules global` once on this machine, so agents read this card even from a parent folder." If the marker is there with an older version than the version in `references/global.md` (compare against `references/global.md`, not the card version), add: "`/house-rules global` has an update".

## update --all <folder>
Every project under a folder (default: the current one), one at a time.
1. Find the projects: the `CLAUDE.md` / `AGENTS.md` files under `<folder>`, up to five levels deep, skipping the folders excluded in `references/init.md` step 1, that hold a `<!-- house-rules:start profile=<id> version=<x.y.z> -->` marker. Group them by git repository: one project per repository, with all its parts.
2. Show one table: project, profiles, the versions in the markers, branch, uncommitted changes (`git status --short` not empty). A project whose markers already hold `0.2.6` is `up to date`.
3. For each project that is behind, in the table's order: if it has uncommitted changes, mark it `skipped: uncommitted changes` and go on; otherwise run steps 2 to 4 above in it, with its own differences and its own OK. One OK never covers two projects, and the `update --all` request itself is not an OK: ask for one project, write it, then show the next.
4. End with the table again and the result for each project: `updated`, `skipped` and why, or `up to date`, plus the global-rule check from step 5 once.
