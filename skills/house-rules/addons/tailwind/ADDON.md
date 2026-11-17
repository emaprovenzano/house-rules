---
id: tailwind
name: Tailwind CSS v4
version: 0.1.0
source: published
---

# Tailwind CSS

How styles are written with Tailwind CSS v4. The setup per framework (Vite plugin, PostCSS) is in the framework profile's `## Styling` table.

## Rules
- **TW-MAP-01** `review` — Design tokens are theme variables in the `@theme` block of the main CSS file, next to `@import "tailwindcss"`; `:root` only for variables that must not generate utilities ([docs](https://tailwindcss.com/docs/theme)). Components use the generated utilities (CORE-UI-01).
- **TW-PAT-01** `review` — No arbitrary values (`bg-[#1a2b3c]`, `p-[13px]`) when a theme token exists; a value used more than once becomes a token.
- **TW-PAT-02** `review` — Class names are written whole in the source, never built from pieces (`bg-${color}-500`): Tailwind finds classes by scanning files as plain text ([docs](https://tailwindcss.com/docs/detecting-classes-in-source-files)). Conditional classes use complete strings, or the project's class helper (`clsx`, `cn`) if it has one.
- **TW-PAT-03** `review` — A group of classes repeated in several places becomes a component (or a variant of one), not an `@apply` rule; `@apply` only for markup you do not control.
- **TW-PAT-04** `enforced` — Classes are in Tailwind's recommended order (`prettier-plugin-tailwindcss`, run by the format gate).
- **TW-PAT-05** `enforced` — Valid CSS in `.css` files, with Tailwind's at-rules (`@theme`, `@utility`, `@apply`…) allowed; no `!important`.

## Gates
| Rules | Tool | Config | Mode |
|---|---|---|---|
| TW-PAT-04 | Prettier with `prettier-plugin-tailwindcss` (the profile's format gate) | the project's Prettier config, `plugins` | block |
| TW-PAT-05 | stylelint (`stylelint-config-recommended`, Tailwind at-rules allowed) on changed `.css` files | checks/stylelint.config.mjs | block |

## Review checklist
- TW-MAP-01 New tokens are added to `@theme`, not hard-coded.
- TW-PAT-01 No arbitrary value where a token exists.
- TW-PAT-02 No class name built from pieces.
- TW-PAT-03 No new `@apply` for a group that could be a component.
