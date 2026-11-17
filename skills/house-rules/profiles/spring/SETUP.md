# Setup: spring

What the agent does when it sets up a project with this profile (`references/init.md`). The profile's card is `CARD.md`. Module the code imports, as evidence that the folder is a Spring app: `org.springframework`.

## Detect
All of these hold in the folder:
- `pom.xml` exists and its text matches the regex `org\.springframework\.boot`.

Evidence for a part: the condition above, and how many source files import `org.springframework`.

## Dev tools
Maven plugins and test dependencies have no install command. Look for these names in `pom.xml`: `spotless-maven-plugin`, `spring-modulith-starter-test`. For each one missing, copy its block from `.house-rules/templates/pom.xml` into `pom.xml`: only show the blocks and where they go: do not edit `pom.xml` and do not run any command unless the user asks.

## Files to copy
| source | target | skip if exists | replaces (ask first) | how |
|---|---|---|---|---|
| `files/checkstyle.xml` | `.house-rules/checkstyle.xml` | | | copy |

## Checks
`MVN` = `./mvnw -q -B` when the folder has a `mvnw` file, otherwise `mvn -q -B`. `{files}` = the changed files whose extension is `.java`.

| step | command | scope |
|---|---|---|
| format fix | `MVN spotless:apply -DspotlessFiles=<regexes>` | changed files |
| lint | `MVN org.apache.maven.plugins:maven-checkstyle-plugin:3.6.0:check -Dcheckstyle.config.location=.house-rules/checkstyle.xml -Dcheckstyle.includes=<paths> -Dcheckstyle.includeTestSourceDirectory=true -Dcheckstyle.consoleOutput=true` | changed files |
| typecheck | `MVN compile` | whole project |
| boundaries | `MVN test -Dtest=ModularityTests -Dsurefire.failIfNoSpecifiedTests=false` | whole project |

Write `MVN` as the real prefix on the card (`./mvnw -q -B` or `mvn -q -B`). The two file-dependent arguments:
- `<regexes>`: one regex per changed file, comma-separated: `.*/` followed by the file's path with the regex characters escaped (for example `.*/src/main/java/com/example/app/payment/PaymentService\.java`).
- `<paths>`: each changed file's path after `src/main/java/` or `src/test/java/`, comma-separated (for example `com/example/app/payment/PaymentService.java`). Changed `.java` files outside those two folders are left out; with none left, skip the step.

On the card, write the file-dependent arguments as `<changed files>` placeholders in the same way: `-DspotlessFiles=<regexes of changed files>`, `-Dcheckstyle.includes=<changed files, relative to src/main/java or src/test/java>`.

Not on the card (pre-commit, CI, one-time formatting; `references/checks.md`):

| step | command | scope |
|---|---|---|
| format check | `MVN spotless:check -DspotlessFiles=<regexes>` | changed files |
| lint fix | none | |
| format all (once, in its own commit) | `MVN spotless:apply` | whole project |

## Notes
- Checkstyle runs through its plugin coordinates and needs nothing in `pom.xml`; Spotless and the Modulith test need the blocks of `templates/pom.xml` (see Dev tools).
- A Maven run that exits non-zero without printing an error line (missing plugin, broken configuration) is a failed check, not a pass: say so and show the first `[ERROR]` line.
- Maven prints each `javac` error twice; read each once. The `compile` step catches calls to a package-private class of another domain (`is not public in`): the fix is to call that domain's service, not to make the class public (SP-LAY-02).
- `ModularityTests` prints its violations after the line `Violations:`: cycles between slices and access to another domain's `internal` package (SP-LAY-02). If the project does not compile, that test does not run; the `compile` step reports that.
- `./mvnw` is used when it exists, otherwise `mvn` (see Toolchains in `PROFILE.md`).
- Each Maven run takes seconds (see `PROFILE.md`, Gates).
