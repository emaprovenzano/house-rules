// oxlint config for the house-rules `express` profile (needs the Node `oxlint` package). Run as `oxlint --quiet`.
// Layer rules match the import string by file role (`<domain>.<role>.ts`), so a new domain is covered without
// editing this file. When several overrides match a file the last one wins, so each role repeats the
// cross-domain group.
import { defineConfig } from "oxlint";

const role = (...names: string[]) =>
  names.flatMap((name) => [`./*.${name}*`, `**/*.${name}*`]);
const otherDomain = [
  "../*/*.repository*",
  "../*/*.controller*",
  "../*/*.router*",
];
const noExpress = {
  name: "express",
  message: "EX-LAY-01: no Express outside routers, controllers, core.",
};

type Restriction = [
  "error",
  {
    paths: { name: string; message: string }[];
    patterns: { group: string[]; message: string }[];
  },
];

function restrict(
  files: string[],
  group: string[],
  message: string,
  paths: { name: string; message: string }[] = [],
) {
  const rule: Restriction = [
    "error",
    { paths, patterns: [{ group, message }] },
  ];
  return { files, rules: { "no-restricted-imports": rule } };
}

export default defineConfig({
  plugins: ["typescript", "oxc", "import", "node"],
  rules: {
    "no-unused-vars": "error",
    // EX-PAT-04: log through core/logger.ts.
    "no-console": "error",
    // EX-PAT-05: settings are read once, in core/config.ts.
    "node/no-process-env": "error",
  },
  overrides: [
    { files: ["src/core/config.ts"], rules: { "node/no-process-env": "off" } },
    // EX-LAY-02: another domain is used only through its service and schemas.
    restrict(
      ["src/*/*.ts"],
      otherDomain,
      "EX-LAY-02: use the other domain's service.",
    ),
    // EX-LAY-01: inside a domain, router -> controller -> service -> repository.
    restrict(
      ["src/*/*.router.ts"],
      [...role("service", "repository"), ...otherDomain],
      "EX-LAY-01: a router calls only its controller.",
    ),
    restrict(
      ["src/*/*.controller.ts"],
      [...role("repository", "router"), ...otherDomain],
      "EX-LAY-01: a controller calls a service, not a repository.",
    ),
    restrict(
      ["src/*/*.service.ts"],
      [...role("controller", "router"), ...otherDomain],
      "EX-LAY-01/02: own repository, other domains' services.",
      [noExpress],
    ),
    restrict(
      ["src/*/*.repository.ts"],
      [...role("service", "controller", "router"), ...otherDomain],
      "EX-LAY-01: a repository only reaches the data.",
      [noExpress],
    ),
    restrict(
      ["src/*/*.schemas.ts"],
      role("service", "repository", "controller", "router"),
      "EX-LAY-01: schemas import no domain file.",
      [noExpress],
    ),
    // EX-LAY-03: core is shared and imports no domain.
    restrict(
      ["src/core/**"],
      role("service", "repository", "controller", "router", "schemas"),
      "EX-LAY-03: core imports no domain.",
    ),
  ],
});
