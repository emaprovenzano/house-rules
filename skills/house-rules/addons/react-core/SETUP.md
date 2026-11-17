# Setup: react-core

Add-on with the rules every React codebase shares, whatever the framework (React + Vite, Next, React islands in Astro). It has no card line, no files to copy and no checks of its own: its rules are checked by the framework profile's linter (`ADDON.md`, Gates).

## Detect
All of these hold in the folder:
- `package.json` exists and has the key `dependencies.react`.

A profile that lists it under "always included" applies it without checking this condition (`react`, `next`); `astro` applies it only when the condition holds.
