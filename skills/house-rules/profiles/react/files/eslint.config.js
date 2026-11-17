// @ts-check
// ESLint config for the house-rules `react` profile (projects that already use ESLint; ESLint 9, TypeScript up to 6.0).
// Zones are built from the folders in src/features/ and src/components/, so a new feature or domain is covered without editing this file.
import fs from "node:fs";
import path from "node:path";
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import importPlugin from "eslint-plugin-import";
import prettier from "eslint-config-prettier";
import globals from "globals";

const GENERIC = ["ui", "form", "layout"];
const SHARED = ["assets", "config", "hooks", "lib", "stores", "styles", "testing", "types", "utils"];

function subfolders(...parts) {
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

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    plugins: { import: importPlugin },
    languageOptions: { globals: globals.browser },
    settings: { "import/resolver": { typescript: true, node: true } },
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            // RE-LAY-01, RE-LAY-02: a feature imports only from itself and shared code, never components or app.
            ...features.map((feature) => ({
              target: `./src/features/${feature}`,
              from: "./src/features",
              except: [`./${feature}`],
              message: "RE-LAY-02: features do not import from each other.",
            })),
            {
              target: "./src/features",
              from: ["./src/components", "./src/app"],
              message: "RE-LAY-01: features do not import components or src/app/.",
            },
            // RE-LAY-02: a domain component takes logic only from its own feature.
            ...domains.map((domain) => ({
              target: `./src/components/${domain}`,
              from: "./src/features",
              except: [`./${domain}`],
              message: `RE-LAY-02: components/${domain} takes logic only from features/${domain}.`,
            })),
            {
              target: "./src/components",
              from: "./src/app",
              message: "RE-LAY-01: components do not import from src/app/.",
            },
            // RE-LAY-01: generic components and shared code import only shared code.
            ...[...GENERIC.map((name) => `./src/components/${name}`), ...SHARED.map((name) => `./src/${name}`)].map(
              (target) => ({
                target,
                from: ["./src/features", "./src/app", ...domains.map((domain) => `./src/components/${domain}`)],
                message: "RE-LAY-01: generic components and shared code do not import features, domain components or app.",
              }),
            ),
          ],
        },
      ],
    },
  },
  prettier,
]);
