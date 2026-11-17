# analyze — learning the user's own structure

Read-only on the analysed repo. The result is a **user profile**: the same format as a published profile (`references/profile-contract.md`: `PROFILE.md`, `CARD.md`, `SETUP.md`, `files/`), with `source: analyzed`, saved in `~/.house-rules/profiles/<id>/` only after the user confirms it.

Tell the user before starting that it reads code and costs tokens. Survey the folders first, then open only a few sample files: that keeps the cost low.

## Steps
1. Survey the repo with the file tools; there is no scan program. Source root: `src`, `app` or `src/main/java`, unless the user names another. Never open `.env*` files; skip dependencies, build output and VCS folders (`node_modules`, `dist`, `build`, `target`, `out`, `coverage`, `venv`, `.venv`, `__pycache__`, `.next`, `.git`). Collect: folders with file counts, naming styles, co-located files, which top folders import which, alias versus `../` imports, barrel files, configs, notable dependencies, sample paths.
2. From the survey, list the kinds of things the repo has (pages, generic components, domain components, API calls, services, hooks, types, enums, utils, routes…) and where each lives. Open 2 or 3 samples per kind, the first lines only, to confirm the pattern (what a file imports and exports, its suffix, its stylesheet).
3. Write the profile:
   - **Map, Naming, Layers, Patterns, Contracts, Choices** from what the majority of files do. Every rule carries `evidence:` (2–3 paths, or a count from the survey) and `confidence:` (`high` when nearly every file follows it, `medium` when most do, `low` otherwise).
   - **Structure only.** A defect seen in the code (a bug, a disabled lint rule, a query in a controller, a layer skipped once) never becomes a rule. List defects in the report instead.
   - A rule of the core principles always wins: if the code breaks one, the rule comes from the principle and the Map from the code.
   - **Two competing conventions** (for example default and named exports): write the majority as the rule, show both with counts and examples in the report, and ask which one is meant.
   - `SETUP.md` (sections in `references/profile-contract.md`): detect conditions for the stack combination, the project's own tools as checks (its formatter config, its linter), and under `## Files to copy` only the configs a new project needs, kept in `files/`. `CARD.md`: the "what goes where" table and the rules most likely to be broken, about 30 lines.
4. Validate the draft by hand against `references/profile-contract.md`: frontmatter fields, required sections in order, unique and well formed rule IDs, every `enforced` rule in `## Gates` and every `review` rule in `## Review checklist`, `evidence` on every rule, every file `SETUP.md` cites present in the folder.
5. Report to the user, in this order: "analysis done, here is the result" as a table of what goes where; the competing conventions, each as a question with the counts ("which one do you choose?"); the defects left out, one line each; what was not checked. Save to `~/.house-rules/profiles/<id>/` only after the user confirms or corrects it, then tell them they can keep a copy of that folder and restore it on another machine by copying it back.

Name the profile after the stack combination it describes (`react-scss`), with `extends:` set to the published profile of the same stack. Leave the `## Add-ons` section out of its `SETUP.md`: the styling rules come from the analysed repo, and the published add-ons would add a second, possibly different, set (`references/profile-contract.md`, Add-ons). Name an add-on only when the repo shows no styling rules of its own and the user agrees.
