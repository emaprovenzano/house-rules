// oxlint config for the house-rules `react` profile (default linter; needs the Node `oxlint` package, Node 22.18+ or 24+).
// Zones are built from the folders in src/features/ and src/components/, so a new feature or domain is covered without editing this file.
// oxlint matches the import string, not the resolved file, so parent imports must use the `@/` alias (RE-PAT-03).
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "oxlint";

const GENERIC = ["ui", "form", "layout"];
const SHARED = ["assets", "config", "hooks", "lib", "stores", "styles", "testing", "types", "utils"];

function subfolders(...parts: string[]): string[] {
  const dir = path.join(import.meta.dirname, "src", ...parts);
  return fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];
}

const features = subfolders("features");
const domains = subfolders("components").filter((name) => !GENERIC.includes(name));
const domainComponents = ["@/components/*/**", ...GENERIC.map((name) => `!@/components/${name}/**`)];

const noParentImport = {
  group: ["../*", "../**"],
  message: "RE-PAT-03: import from a parent folder with `@/`, never `../`.",
};

type Restriction = ["error", { patterns: { group: string[]; message: string }[] }];

function restrict(files: string[], group: string[], message: string) {
  const rule: Restriction = ["error", { patterns: [noParentImport, { group, message }] }];
  return { files, rules: { "no-restricted-imports": rule } };
}

export default defineConfig({
  plugins: ["react", "typescript", "oxc", "import"],
  rules: {
    "react/rules-of-hooks": "error",
    "react/exhaustive-deps": "warn",
    "react/no-unstable-nested-components": "error",
    "react/only-export-components": ["warn", { allowConstantExport: true }],
    "no-unused-vars": "error",
    // RE-PAT-03: imports from a parent folder use the `@/` alias.
    "no-restricted-imports": ["error", { patterns: [noParentImport] }],
  },
  overrides: [
    // RE-LAY-01, RE-LAY-02: a feature imports only from itself and shared code, never components or app.
    ...features.map((feature) =>
      restrict(
        [`src/features/${feature}/**`],
        ["@/features/*/**", `!@/features/${feature}/**`, "@/components/**", "@/app/**"],
        "RE-LAY-01/02: a feature imports only from itself and shared folders.",
      ),
    ),
    // RE-LAY-02: a domain component takes logic only from its own feature.
    ...domains.map((domain) =>
      restrict(
        [`src/components/${domain}/**`],
        ["@/features/*/**", `!@/features/${domain}/**`, "@/app/**"],
        `RE-LAY-02: components/${domain} takes logic only from features/${domain}.`,
      ),
    ),
    // RE-LAY-01: generic components and shared code import only shared code.
    restrict(
      [...GENERIC.map((name) => `src/components/${name}/**`), ...SHARED.map((name) => `src/${name}/**`)],
      ["@/features/**", "@/app/**", ...domainComponents],
      "RE-LAY-01: generic components and shared code do not import features, domain components or app.",
    ),
  ],
});
