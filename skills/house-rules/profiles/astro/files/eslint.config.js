// ESLint config for the house-rules `astro` profile: .astro, .ts and .tsx files.
// React islands: if eslint-plugin-react-hooks is installed, its rules apply (react-core add-on).
import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";

const reactHooks = await import("eslint-plugin-react-hooks").then((m) => m.default).catch(() => null);

export default [
  { ignores: ["dist/", ".astro/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  ...(reactHooks ? [{ files: ["**/*.tsx"], ...reactHooks.configs.flat.recommended }] : []),
];
