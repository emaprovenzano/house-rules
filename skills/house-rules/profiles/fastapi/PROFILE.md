---
id: fastapi
name: FastAPI + SQLAlchemy + Pydantic
version: 0.1.0
source: published
extends: null
---

<!-- Detection, gate commands and installed config files are in SETUP.md. -->

# FastAPI + SQLAlchemy + Pydantic

An HTTP API written with FastAPI, SQLAlchemy 2 for the database and Pydantic for the API schemas.

FastAPI's own docs show how to split endpoints (one `APIRouter` per module, included by `main.py`) but not where models, logic and queries go ([Bigger Applications](https://fastapi.tiangolo.com/tutorial/bigger-applications/)). The official [full-stack template](https://github.com/fastapi/full-stack-fastapi-template) groups by layer in single files and runs queries inside the endpoints. This profile groups code **by domain**, as [fastapi-best-practices](https://github.com/zhanymkanov/fastapi-best-practices) does, and adds a repository layer so that endpoints stay thin and queries live in one place. It is a documented choice, not an official standard.

## Map
```
app/
  main.py                  creates the app, includes each domain's router
  core/
    config.py              settings (pydantic-settings), read once here
    db.py                  engine, session, declarative Base
    dependencies.py        dependencies shared by every domain (SessionDep, CurrentUser)
    security.py            hashing, tokens
    exceptions.py          base exceptions and their handlers
  <domain>/                one package per domain (payments, users); only the modules it needs
    router.py              endpoints: read input, call the service, return a schema
    schemas.py             Pydantic models: API input and output
    service.py             business rules
    repository.py          queries
    models.py              SQLAlchemy tables
    dependencies.py        dependencies of this domain
    exceptions.py          errors of this domain
tests/                     mirrors app/ (tests/payments/test_router.py)
```

| What | Where |
|---|---|
| Endpoint | `app/<domain>/router.py` |
| Request or response body | `app/<domain>/schemas.py` |
| Business rule | `app/<domain>/service.py` |
| Query | `app/<domain>/repository.py` |
| Table | `app/<domain>/models.py` |
| Dependency used by one domain | `app/<domain>/dependencies.py`; by every domain: `app/core/dependencies.py` |
| Setting, environment variable | `app/core/config.py` |
| Error | `app/<domain>/exceptions.py`, based on `app/core/exceptions.py` |
| Test | `tests/<domain>/` |

- **FA-MAP-01** `review` — `app/main.py` creates the app and includes the routers; settings, database, security and shared dependencies live in `app/core/`.
- **FA-MAP-02** `review` — Each domain is a package `app/<domain>/` with the modules above; create only those it needs, but keep each kind of code in its module even when the domain is small.
- **FA-MAP-03** `review` — Tests live in `tests/`, mirroring `app/`.

## Naming
- **FA-NAM-01** `review` — Modules, functions and variables in `snake_case`, classes in `PascalCase`; the domain package name is plural (`payments`).
- **FA-NAM-02** `review` — Schemas carry their role as a suffix: `PaymentCreate`, `PaymentUpdate`, `PaymentPublic`; the table class has the bare name (`Payment`).

## Layers
Inside a domain, calls go one way: router → dependencies → service → repository → models. Schemas and models do not import each other, so the API schemas can be reused by another backend.

| Module | May import | Must not contain |
|---|---|---|
| `router.py` | service, schemas, dependencies | queries, SQLAlchemy, business rules |
| `service.py` | repository, schemas, other domains' services | HTTP details (`Request`, status codes) |
| `repository.py` | models, SQLAlchemy | business rules |
| `models.py` / `schemas.py` | `app/core` | each other |

- **FA-LAY-01** `enforced` — Inside each domain imports go one way: router → dependencies → service → repository → models; `schemas` and `models` never import each other; a router never imports SQLAlchemy.
- **FA-LAY-02** `enforced` — A domain never imports another domain's `repository` or `models`; it calls that domain's service.
- **FA-LAY-03** `review` — An endpoint is `async def` only if everything it awaits is non-blocking I/O; otherwise it is `def` and FastAPI runs it in a thread pool.
- **FA-LAY-04** `review` — The service returns schemas (or plain values), never SQLAlchemy objects or repository classes, so the router never sees a table. Re-exporting a repository class from the service (`from .repository import Store as Store`) passes the import check but breaks this rule.

## Patterns
- **FA-PAT-01** `review` — Each router is `APIRouter(prefix="/<domain>", tags=["<domain>"])`, one endpoint per function, included once in `app/main.py`.
- **FA-PAT-02** `review` — Dependencies are `Annotated` aliases (`SessionDep = Annotated[Session, Depends(get_session)]`), defined in a `dependencies.py`.
- **FA-PAT-03** `review` — Every endpoint declares its response type (return annotation or `response_model`).

```python
# app/payments/router.py
from fastapi import APIRouter

from app.core.dependencies import SessionDep
from app.payments import service
from app.payments.schemas import PaymentPublic

router = APIRouter(prefix="/payments", tags=["payments"])


@router.get("/")
def read_payments(session: SessionDep) -> list[PaymentPublic]:
    return service.list_payments(session)
```

## Contracts
- **FA-CON-01** `review` — The Pydantic schemas in `schemas.py` are the contract with the frontend. The frontend's types follow them, or are generated from the OpenAPI schema; a change to a schema updates the frontend in the same task.

## Choices
Defaults for a new project. An existing project's choice, or the user profile, wins.

- **FA-CHO-01** `review` — Database: SQLAlchemy 2 (`Mapped`, `mapped_column`) with Pydantic schemas kept separate by default; SQLModel or another ORM if the project has it.
- **FA-CHO-02** `review` — Type checker: mypy in strict mode by default; ty (faster, still beta) or pyright if the project uses it.
- **FA-CHO-03** `review` — Tests: none by default (no `test` gate in `SETUP.md`); with pytest, new code follows the existing tests.
- **FA-CHO-04** `review` — Migrations: Alembic if the project has it; new tables come with a migration.

## Protected paths
- **FA-PRO-01** `review` — Tool configuration (`pyproject.toml` tool sections and dependencies, `uv.lock`, `alembic.ini`) changes only when the task asks for it.
- **FA-PRO-02** `review` — Applied migrations are never edited; a change is a new migration.

## Gates
| Rules | Tool | Config | Mode |
|---|---|---|---|
| CORE-FORMAT-01 | `ruff format --check` on changed files | files/pyproject.toml | block |
| CORE-DONE-03 | `ruff check` (`F401`, `F841`, `ARG001`) | files/pyproject.toml | block |
| FA-LAY-01, FA-LAY-02 | import-linter contracts built from the packages in `app/` | `[tool.importlinter]` in `pyproject.toml`, written as `SETUP.md` says | block |
| — | `mypy app` (strict) | files/pyproject.toml | block |

`ruff check --fix` runs before `ruff format`, as Ruff recommends, so imports are sorted and unused ones removed without the model seeing them ([Ruff formatter](https://docs.astral.sh/ruff/formatter/)). The editor uses Ruff too, so saving and the gate agree. mypy and the boundary check look at the whole project and run once, when the agent finishes. Rules from the official template: `E W F I B C4 UP ARG001 T201`.

Dev dependencies for the checks: `ruff`, `mypy`, `import-linter`.

## Review checklist
- FA-MAP-01 App creation, routers and `core/` as in the Map.
- FA-MAP-02 Each kind of code in its module of the domain.
- FA-MAP-03 Tests mirror `app/`.
- FA-NAM-01 Naming as in Python conventions; plural domain packages.
- FA-NAM-02 Schemas carry their role suffix.
- FA-LAY-03 `async def` only for non-blocking endpoints.
- FA-LAY-04 Services return schemas, not tables.
- FA-PAT-01 One router per domain, with prefix and tags, included in `main.py`.
- FA-PAT-02 Dependencies are `Annotated` aliases in a `dependencies.py`.
- FA-PAT-03 Every endpoint declares its response type.
- FA-CON-01 Frontend types follow the changed schemas.
- FA-CHO-01 Database layer follows the project's choice.
- FA-CHO-02 Type checker follows the project's choice.
- FA-CHO-03 Tests follow the project's runner, if any.
- FA-CHO-04 New tables come with a migration.
- FA-PRO-01 No tool configuration changed unasked.
- FA-PRO-02 No applied migration edited.

## Toolchains
| Tool | Detect | Commands |
|---|---|---|
| uv | `uv.lock` | `uv sync`, `uv run fastapi dev`, `uv run <tool>` |
| pip + venv | `requirements*.txt`, no `uv.lock` | `python -m venv .venv`, `pip install -r requirements.txt`; gates without `uv run` |
| Poetry | `poetry.lock` | `poetry install`, `poetry run <tool>` |
