---
id: react-core
name: React components, hooks and state
version: 0.1.0
source: published
---

# React core

Rules for writing React components, whatever the framework. Where files go is in the framework profile (`profile.md`).

## Rules
- **RE-NAM-01** `review` — Components have a capitalised name (`UserCard`), one exported component per file.
- **RE-NAM-02** `enforced` — Hooks start with `use` and are called only at the top level of a component or another hook.
- **RE-LAY-03** `enforced` — Components and hooks are pure: side effects run in effects or event handlers, never during render; props and state are never mutated.
- **RE-LAY-04** `review` — State starts local (`useState`); when two components need it, it moves to their closest common parent; complex updates use `useReducer`; deep trees use reducer plus context. A state library only if the project already has one. Values that can be computed from state are computed during render, not stored.
- **RE-PAT-01** `review` — Import files directly; no barrel files (`index.ts` that only re-exports). Barrel files hurt tree shaking and slow down builds.
- **RE-PAT-02** `enforced` — Components are defined at module level, never inside another component (an inner component remounts on every render and loses its state).

## Gates
| Rules | Tool | Mode |
|---|---|---|
| RE-NAM-02, RE-LAY-03, RE-PAT-02 | the framework profile's linter: oxlint `react/rules-of-hooks`, `react/no-unstable-nested-components`; ESLint `eslint-plugin-react-hooks` (`rules-of-hooks`, `static-components`, `purity`, `immutability`) | block |

## Review checklist
- RE-NAM-01 Component names are capitalised; one exported component per file.
- RE-LAY-04 State sits at the lowest component that needs it; nothing stored that can be computed.
- RE-PAT-01 No new barrel file; imports point at the file.
