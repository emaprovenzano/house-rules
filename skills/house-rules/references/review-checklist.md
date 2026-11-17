# Review checklist

Used when a project has no `.house-rules/checklist.md`. Go through it for the files a diff creates or changes, then through the profile's `## Review checklist`. Each line names the principle it checks; `enforced` rules are left to the gates.

## Place and reuse
- [ ] Every new file is where the Map puts its kind (CORE-REUSE-04).
- [ ] Nothing new duplicates something that already existed; extensions were preferred to copies (CORE-REUSE-01, CORE-REUSE-02, CORE-ONCE-01).
- [ ] Pieces usable by more than one feature are in the shared place (CORE-REUSE-03).
- [ ] No new folder, pattern or convention without the user's OK (CORE-ASK-01).

## Structure
- [ ] Each file holds one thing and is named after it; functions do one job (CORE-RESP-01, CORE-RESP-02).
- [ ] Calls go one way through the layers; entry points are thin; data access only in the data layer (CORE-LAYER-01, CORE-LAYER-02, CORE-LAYER-03).
- [ ] Shared types are defined once, both sides updated (CORE-CONTRACT-01, CORE-CONTRACT-02).
- [ ] New UI reuses the app's components and tokens; variants instead of copies (CORE-UI-01, CORE-UI-02).

## Scope and simplicity
- [ ] Only what the task needs was touched (CORE-CHANGE-01).
- [ ] No unrequested features, abstractions or error handling for impossible cases (CORE-SIMPLE-01, CORE-SIMPLE-02).
- [ ] Nothing stored that can be derived; no repeated work; server lists bounded (CORE-EFF-01, CORE-EFF-02, CORE-EFF-03).
- [ ] No new dependency without approval (CORE-EFF-05).
- [ ] Cheaper answers were tried before new code, and no required check was dropped to save code (CORE-SIMPLE-03, CORE-SIMPLE-04).
- [ ] Callers, tests and fixtures that depend on the changed code were updated with it; a bug was fixed where it starts, once (CORE-CHANGE-04).

## Errors and inputs
- [ ] Errors go through the project's error path; nothing swallowed (CORE-ERR-01, CORE-ERR-02).
- [ ] Outside inputs are validated at the boundary (CORE-ERR-03).

## Finish
- [ ] Names are specific and keep the same stem across layers; comments say why (CORE-NAME-01, CORE-NAME-02).
- [ ] No commented-out code, debug files or silent TODOs (CORE-DONE-04).
- [ ] The report says what was not verified (CORE-DONE-02); every limit left on purpose has an `hr-note:` (CORE-DONE-05).

## Reporting a review
- Scope: the diff plus what it affects, that is the code that calls what changed, the code it calls, and its tests.
- Report only what you can show. For each problem, describe the input or state and the result it produces; if you cannot, leave the point out. Check each claim against the code before writing it down.
- Sort the problems by weight and number them in one sequence:
  - **Blocking**: wrong behaviour, a security or data problem, a caller or contract that no longer works.
  - **To fix**: a rule of this checklist broken (with its ID), risky logic with no check on it, duplicated code.
  - **Optional**: shorter or faster versions.
  Leave out a group with nothing in it.
- For each problem: `path:line`, what is wrong, the smallest change that fixes it, and the cost of leaving it.
- Close with a one-line decision, `Decision: ready` or `Decision: ready after 1, 3`, then `Not verified:` and what you could not check.
