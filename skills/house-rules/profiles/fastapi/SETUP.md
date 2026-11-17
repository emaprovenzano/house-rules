# Setup: fastapi

What the agent does when it sets up a project with this profile (`references/init.md`). The profile's card is `CARD.md`. Module the code imports, as evidence that the folder is a FastAPI app: `fastapi`.

## Detect
All of these hold in the folder:
- `pyproject.toml` exists and its text matches the regex `fastapi`.

Evidence for a part: the condition above, and how many source files import `fastapi`.

## Dev tools
`uv add --dev ruff mypy import-linter`

## Files to copy
| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/pyproject.toml` | `pyproject.toml` | | | append missing tables |
| (generated, see "Import contracts") | `pyproject.toml` | a `[tool.importlinter]` table outside the markers | | append missing tables |

`append missing tables`: for each TOML table header of the source (`[tool.ruff.lint]`, `[tool.mypy]`), add the table to the target only if the target has no table with that exact header. Existing tables are never touched. If the target does not exist, it is created.

## Checks
`{package}` = the code root: `app` when `app/` exists; otherwise the single package under `src/` (a folder with `__init__.py`, written `src/<name>`); otherwise `src` when it exists; otherwise `app`. Nothing is renamed. `{files}` = the changed files whose extension is `.py`.

| step | command | scope |
|---|---|---|
| format fix | `uv run ruff format {files}` | changed files |
| lint | `uv run ruff check --output-format concise {files}` | changed files |
| typecheck | `uv run mypy {package}` | whole project |
| boundaries | `uv run lint-imports` | whole project |

Not on the card (pre-commit, CI, one-time formatting; `references/checks.md`):

| step | command | scope |
|---|---|---|
| format check | `uv run ruff format --check {files}` | changed files |
| lint fix | `uv run ruff check --fix {files}` | changed files |
| format all (once, in its own commit) | `uv run ruff format {package}` | whole project |

## Import contracts
The boundaries check is import-linter, configured by contracts in `[tool.importlinter]` of the part's `pyproject.toml`. The agent writes them from the domains present in the code (FA-LAY-01, FA-LAY-02), as follows.

Terms:
- **Root package**: the code root as defined in Checks (`app`, or `<name>` for `src/<name>`); in the contracts its import name is the folder name (`app`, `<name>`).
- **Domains**: the sorted names of the sub-folders of the root package that hold an `__init__.py`, minus `core`.
- **Roles and their module names**: `router`, `dependencies`, `service`, `repository`, `models`, `schemas`. The module name is the role name, unless the project's `deviations.md` maps a role to another module (for example `router=routes`, `repository=store`); then use the project's name in every contract below.
- **Internal roles**: `repository` and `models`, the modules a domain never imports from another domain.
- **Database packages**: `sqlalchemy`, `sqlmodel`.

Contracts, in this order (`<root>` = the root package):
1. `layers` (FA-LAY-01): `containers = ["<root>.*"]`; `layers` = `(router)`, `(dependencies)`, `(service)`, `(repository)`, then `(models) | (schemas)` as one entry (the two are independent of each other). Each name is in parentheses (the module may be missing). Name: `FA-LAY-01: router > dependencies > service > repository > models | schemas, inside each domain`. With mapped module names, write the project's names, in the same positions.
2. `router-db` (FA-LAY-01): type `forbidden`; `source_modules = ["<root>.*.router"]`; `forbidden_modules` = the database packages; `allow_indirect_imports = true`. Name: `FA-LAY-01: no database access in a router; queries live in the repository`.
3. One contract per domain, only when the project has at least two domains (FA-LAY-02): type `forbidden`; `source_modules = ["<root>.<domain>"]`; `forbidden_modules` = for each other domain, in sorted order, `<root>.<other>.<module>` for each internal role's module (sorted by module name), leaving out a module the other domain does not have (import-linter stops with `Module ... does not exist`); `allow_indirect_imports = true`. A domain whose list is empty gets no contract. Name: `FA-LAY-02: <root>.<domain> uses other domains only through their service or schemas`.

The section also has `root_package = "<root>"` and `include_external_packages = true` (needed for the database packages), and every contract has an `id`. Write the whole section between the two comment lines `# house-rules:importlinter:start` and `# house-rules:importlinter:end`, so that `update` can replace it. If `pyproject.toml` already has a `[tool.importlinter]` table outside those markers, keep it and tell the user that the project's own contracts win and which of FA-LAY-01 / FA-LAY-02 they should cover.

Example, for an app with the domains `items` and `users` (root package `app`):

```toml
# house-rules:importlinter:start
[tool.importlinter]
root_package = "app"
include_external_packages = true

[[tool.importlinter.contracts]]
id = "fa-lay-01-layers"
name = "FA-LAY-01: router > dependencies > service > repository > models | schemas, inside each domain"
type = "layers"
containers = ["app.*"]
layers = [
    "(router)",
    "(dependencies)",
    "(service)",
    "(repository)",
    "(models) | (schemas)",
]

[[tool.importlinter.contracts]]
id = "fa-lay-01-router-db"
name = "FA-LAY-01: no database access in a router; queries live in the repository"
type = "forbidden"
source_modules = ["app.*.router"]
forbidden_modules = ["sqlalchemy", "sqlmodel"]
allow_indirect_imports = true

[[tool.importlinter.contracts]]
id = "fa-lay-02-items"
name = "FA-LAY-02: app.items uses other domains only through their service or schemas"
type = "forbidden"
source_modules = ["app.items"]
forbidden_modules = ["app.users.models", "app.users.repository"]
allow_indirect_imports = true

[[tool.importlinter.contracts]]
id = "fa-lay-02-users"
name = "FA-LAY-02: app.users uses other domains only through their service or schemas"
type = "forbidden"
source_modules = ["app.users"]
forbidden_modules = ["app.items.models", "app.items.repository"]
allow_indirect_imports = true
# house-rules:importlinter:end
```

A new domain is covered only after the section is written again: run `update`.

## Notes
- `ruff check --fix` runs before `ruff format`, as Ruff recommends, so imports are sorted and unused ones removed. When you fix by hand, use that order.
- Without `uv` (`requirements*.txt`, no `uv.lock`; see Toolchains in `PROFILE.md`) the commands lose the `uv run` prefix: `ruff ...`, `mypy ...`, `lint-imports`.
- `mypy` and `lint-imports` look at the whole project.
- An agent sandbox that allows writes only inside the project (Codex) can block `uv run`, which uses the cache in `~/.cache/uv`. Then run the same commands with `UV_CACHE_DIR=.uv-cache` (add `.uv-cache/` to `.gitignore`) or another writable folder, and `uv run --no-sync` once the environment is installed.
- `lint-imports` prints, for each broken contract, the chain of imports (`app.items.router -> app.users.repository (l.1)`): the file and line to fix are in its first hop.
