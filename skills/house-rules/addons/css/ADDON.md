---
id: css
name: CSS (CSS Modules or scoped styles)
version: 0.1.0
source: published
---

# CSS

How styles are written with plain CSS. Where the files go (next to the component, scoped `<style>`…) is in the framework profile's `## Styling` table.

## Rules
- **CSS-MAP-01** `review` — Design tokens (colours, spacing, radii, font sizes, shadows, z-index) are CSS custom properties defined once in the tokens file the framework profile names; components use `var(--…)`, never raw values (CORE-UI-01).
- **CSS-PAT-01** `review` — Component styles are scoped to the component (CSS Module or the framework's scoped styles); global selectors only in the global styles file.
- **CSS-PAT-02** `enforced` — Valid CSS: no unknown properties, at-rules or pseudo-classes, no duplicate selectors, no `!important`.
- **CSS-NAM-01** `review` — Class names follow the project's style; in a new project, camelCase in CSS Modules (`.userCard`, used as `styles.userCard`).

## Gates
| Rules | Tool | Config | Mode |
|---|---|---|---|
| CSS-PAT-02 | stylelint (`stylelint-config-recommended`, `declaration-no-important`) on changed `.css` files | checks/stylelint.config.mjs | block |

## Review checklist
- CSS-MAP-01 No raw colour, spacing or size values where a token exists; new values become tokens.
- CSS-PAT-01 No global selector outside the global styles file.
- CSS-NAM-01 Class names follow the project's style.
