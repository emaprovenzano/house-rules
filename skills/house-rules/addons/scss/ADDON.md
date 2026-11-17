---
id: scss
name: SCSS (Dart Sass)
version: 0.1.0
source: published
---

# SCSS

How styles are written with SCSS. Where the files go is in the framework profile's `## Styling` table.

## Rules
- **SC-MAP-01** `review` — Design tokens live once in `src/styles/_tokens.scss` (as CSS custom properties or SCSS variables, as the project already does); mixins in `src/styles/_mixins.scss`. Components use them, never raw values (CORE-UI-01).
- **SC-PAT-01** `enforced` — Partials are loaded with `@use` (or `@forward`), never `@import`: deprecated, and removed in Dart Sass 3 ([Sass docs](https://sass-lang.com/documentation/at-rules/import/)).
- **SC-PAT-02** `enforced` — Nesting is at most three levels deep; deeper selectors are split or flattened.
- **SC-PAT-03** `enforced` — Valid SCSS: no unknown properties or at-rules, no duplicate selectors, no `!important`.
- **SC-PAT-04** `review` — Component styles are scoped to the component (CSS Module or the framework's scoped styles); global selectors only in the global styles file.
- **SC-NAM-01** `review` — Class names follow the project's style; in a new project, camelCase in CSS Modules (`.userCard`, used as `styles.userCard`).

## Gates
| Rules | Tool | Config | Mode |
|---|---|---|---|
| SC-PAT-01, SC-PAT-02, SC-PAT-03 | stylelint (`stylelint-config-recommended-scss`, `at-rule-disallowed-list: import`, `max-nesting-depth: 3`) on changed `.scss` files | checks/stylelint.config.mjs | block |

## Review checklist
- SC-MAP-01 No raw values where a token exists; new values become tokens in `_tokens.scss`.
- SC-PAT-04 No global selector outside the global styles file.
- SC-NAM-01 Class names follow the project's style.
