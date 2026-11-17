# Spec sections for code tasks

Add these two sections to every task spec that writes code, after the scope, and the extra lines to the report format.

```markdown
## Reuse
<existing components, hooks, services, helpers or types the task must use, with paths;
"none found" only after searching the code, and the project's index if it has one>

## Where the code lives
<files to create or change, per layer of the profile's Map; new shared pieces and where they go;
files that must not get new logic (for example a page or a router)>
```

Describe the behaviour wanted and the component or layer responsible for it. Do not dictate the exact line or property to change: that leads to local patches instead of fixes in the right place.

Report format, extra lines:
```
REUSED: <existing pieces used>
NEW: <new files, components or functions, and why nothing existing fitted>
MERGED: <duplicates merged in this change, or none>
```
