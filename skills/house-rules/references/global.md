# global

Writes one rule in each agent's global instruction file, so the agent reads a project's card even when the session starts above the repository (a workspace folder with several repositories) or the agent does not load the cards of sub-folders (Codex).

## Steps
1. Find the agents installed for this user (their folder exists) and the file each one reads:

   | Agent | Global file |
   |---|---|
   | Claude Code | `~/.claude/CLAUDE.md` |
   | Codex | `$CODEX_HOME/AGENTS.md`, default `~/.codex/AGENTS.md` |
   | OpenCode | `~/.config/opencode/AGENTS.md` if it exists; otherwise nothing to write: OpenCode reads `~/.claude/CLAUDE.md` when its own file is missing. Never create `~/.config/opencode/AGENTS.md`, because it would hide `~/.claude/CLAUDE.md` from OpenCode. |

   For any other agent, show the block and say where the user can paste it.
2. Show the plan, one line per file: `add` (no block yet), `replace` (block with an older version), `keep` (same version). Write only after the user confirms. A question that was cancelled, or that cannot be asked (a non-interactive run), is not an OK, even when the tool says to continue without an answer: write nothing, show the plan and the question in the reply, and stop there.
3. Write the block below with the file tools. If the markers are there, replace the text between them; otherwise append it at the end of the file after a blank line. Create the file only if it does not exist. Never change anything outside the markers.
4. Report the files changed.

`global --remove`: delete the block, markers included, from each file; nothing else.

## Block
```markdown
<!-- house-rules:global:start version=0.2.6 -->
## house-rules
- Once per task, before the first file edit, find the nearest folder above the file that contains `.house-rules/` (stop at the git repository root). If found, read the house-rules block in that folder's `AGENTS.md` (or `CLAUDE.md`) and its `.house-rules/deviations.md`, and follow them. Load the `house-rules` skill only for a review, `init` / `update` / `analyze`, or a case the card does not cover.
<!-- house-rules:global:end -->
```
