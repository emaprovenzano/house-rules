// ESLint config for the house-rules `next` profile: the one create-next-app writes (Next.js 16).
// core-web-vitals carries the Next.js rules and eslint-plugin-react-hooks (react-core add-on).
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
