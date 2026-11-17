---
id: spring
name: Spring Boot + Maven (Java)
version: 0.1.0
source: published
extends: null
---

<!-- Detection, gate commands and installed config files are in profile.toml. -->

# Spring Boot + Maven (Java)

An HTTP API written with Spring Boot 4 (Spring MVC) in Java, built with Maven.

Spring Boot prescribes no layout. Its reference puts the `@SpringBootApplication` class in the root package and shows code grouped **by domain**, one package per domain holding its controller, service, repository and entity ([Structuring your code](https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html)); it points to Spring Modulith to enforce that structure. Spring Modulith treats each direct subpackage of the root package as a module: its public types are its API, its subpackages are internal, and `ApplicationModules.verify()` rejects cycles and access to another module's internals ([Spring Modulith, Fundamentals](https://docs.spring.io/spring-modulith/reference/fundamentals.html)). Dependencies are injected through constructors ([Dependency injection](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)); errors are answered as RFC 9457 problems with `ProblemDetail` ([Error responses](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html)). The official example, Petclinic, has no services (controllers call repositories); this profile keeps the service layer, the same choice as the other backend profiles.

A domain package is flat: the repository and the entity are package-private, so the Java compiler itself stops another domain from using them.

## Map
```
src/main/java/com/<org>/<app>/
  Application.java           @SpringBootApplication, nothing else in the root package
  shared/                    code every domain uses: exceptions, the exception handler (flat: subpackages are internal)
  config/                    @Configuration classes (security, CORS, beans)
  <domain>/                  one package per domain (payment, user), singular
    <Name>Controller.java    REST endpoints: read the request, call the service, return a DTO
    <Name>Service.java       public: the domain's API for controllers and other domains
    <Name>Repository.java    package-private: Spring Data repository
    <Name>.java              package-private: the JPA entity
    <Name>Request.java       public record: request body, with Bean Validation constraints
    <Name>Response.java      public record: response body
    internal/                when the domain grows: implementation classes no other domain may use
src/main/resources/
  application.properties     settings
  db/migration/              Flyway migrations, if any
src/test/java/com/<org>/<app>/
  ModularityTests.java       ApplicationModules.verify()
  <domain>/                  tests, same package as the class under test
```

| What | Where |
|---|---|
| REST endpoint | `<domain>/<Name>Controller.java` |
| Business rule, transaction | `<domain>/<Name>Service.java` |
| Query | `<domain>/<Name>Repository.java` |
| Persistent entity | `<domain>/<Name>.java` |
| Request / response body | `<domain>/<Name>Request.java`, `<domain>/<Name>Response.java` (records) |
| Exception, exception handler | `shared/` |
| Bean configuration | `config/` |
| Setting | `src/main/resources/application.properties` |
| Test | `src/test/java/`, same package |

Starting files are in `templates/` (in a project: `.house-rules/templates/`): `pom.xml` with the Spotless and Modulith blocks, `Application.java`, `shared/`, a complete `payment` domain, `ModularityTests.java`. They fix the shape, not the content.

- **SP-MAP-01** `review` — The `@SpringBootApplication` class sits in the root package `com.<org>.<app>` and is the only class there.
- **SP-MAP-02** `review` — Each domain is one package directly under the root, with the files above; create only those it needs, and keep each kind of code in its file even when the domain is small. Implementation classes of a large domain move to `<domain>.internal`.
- **SP-MAP-03** `review` — Code shared by every domain lives in `shared/` (flat) and bean configuration in `config/`; neither holds business rules.
- **SP-MAP-04** `review` — Tests live in `src/test/java` in the package of the class they test; `ModularityTests` sits in the root test package.

## Naming
- **SP-NAM-01** `review` — Packages are lowercase and singular (`payment`). Classes carry their role as suffix: `PaymentController`, `PaymentService`, `PaymentRepository`; the entity has the plain name (`Payment`).
- **SP-NAM-02** `review` — Request and response bodies are `<Name>Request` and `<Name>Response` (`PaymentRequest`, `PaymentResponse`).

## Layers
Inside a domain, calls go one way: controller → service → repository. Another domain is used only through its service and its records.

| Class | May use | Must not contain |
|---|---|---|
| controller | its service, other domains' services, records | repositories, entities in the response, business rules, `try/catch` to build error responses |
| service | its repository and entity, other domains' services, `shared/` | web types (`HttpServletRequest`, `ResponseEntity`, status codes) |
| repository | its entity | business rules |

- **SP-LAY-01** `enforced` — A controller calls a service, never a repository.
- **SP-LAY-02** `enforced` — A domain uses another only through its public types in the base package (service, records); repositories and entities are package-private; no `internal` package of another domain; no cycles between domains.
- **SP-LAY-03** `review` — Controllers and public service methods take and return records, never entities.
- **SP-LAY-04** `review` — Services contain no web types; the controller maps the request to a record and the record to the response.

## Patterns
- **SP-PAT-01** `enforced` — Dependencies come through the constructor into `final` fields; no `@Autowired` on fields.
- **SP-PAT-02** `review` — Request and response bodies are Java records.
- **SP-PAT-03** `review` — Errors: services throw exceptions from `shared/` (`NotFoundException`); one `@RestControllerAdvice` that extends `ResponseEntityExceptionHandler` turns them into `ProblemDetail` (`application/problem+json`). Controllers do not catch exceptions to build error responses.
- **SP-PAT-04** `review` — Request bodies are validated with `@Valid` and Bean Validation constraints on the record.
- **SP-PAT-05** `review` — `@Transactional` goes on public service methods (`readOnly = true` for reads), never on controllers.

```java
// payment/PaymentController.java
@RestController
@RequestMapping("/payments")
class PaymentController {

    private final PaymentService service;

    PaymentController(PaymentService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    PaymentResponse create(@Valid @RequestBody PaymentRequest request) {
        return service.create(request);
    }
}
```

## Contracts
- **SP-CON-01** `review` — The `<Name>Request` and `<Name>Response` records are the contract with the frontend; the frontend's types follow them (or are generated from the OpenAPI document), and a change to a record updates the frontend in the same task.

## Choices
Defaults for a new project. An existing project's choice, or the user profile, wins.

- **SP-CHO-01** `review` — Java 21 (LTS) for a new project; an existing project keeps its version.
- **SP-CHO-02** `review` — Maven with the wrapper (`./mvnw`). Gradle projects are not detected yet.
- **SP-CHO-03** `review` — Data: Spring Data JPA; another library (JDBC, jOOQ) lives behind the repository the same way.
- **SP-CHO-04** `review` — No Lombok by default: records and explicit constructors. A project that uses Lombok keeps it.
- **SP-CHO-05** `review` — Formatter: palantir-java-format through Spotless. A project with another formatter configured keeps it; then the `format` gate is set to that formatter's check.
- **SP-CHO-06** `review` — Tests: only `ModularityTests` runs as a gate; other tests follow the project's existing ones.

## Protected paths
- **SP-PRO-01** `review` — Build configuration (`pom.xml`, `mvnw`, `.mvn/`, `.house-rules/checks/`) changes only when the task asks for it.
- **SP-PRO-02** `review` — Applied database migrations are never edited; a change is a new migration.

## Gates
| Rules | Tool | Config | Mode |
|---|---|---|---|
| CORE-FORMAT-01 | Spotless with palantir-java-format and `removeUnusedImports`, on changed files | checks/maven.py; the `spotless-maven-plugin` block of `templates/pom.xml` | block |
| CORE-DONE-03, SP-LAY-01, SP-PAT-01 | Checkstyle on changed files (`UnusedImports`, `UnusedLocalVariable`, `MatchXpath` rules with the rule ID in the message) | checks/checkstyle.xml; checks/maven.py | block |
| SP-LAY-02 | `mvn compile` (package-private classes of another domain do not compile) and `ModularityTests` (`ApplicationModules.verify()`: cycles, `internal` packages), once when the agent finishes | checks/maven.py; `spring-modulith-starter-test` in `pom.xml` | block |

`checks/maven.py` runs every gate with `./mvnw` (or `mvn`) and prints one `path:line:col: message` line per error. Checkstyle runs through its plugin coordinates and needs nothing in `pom.xml`; Spotless and the Modulith test do: `init` reports them when `pom.xml` lacks them. Each Maven run takes seconds (format check about 2 s, Checkstyle about 5 s, compile and the Modulith test 10–20 s), so the edit hooks are slower than with the TypeScript profiles.

## Review checklist
- SP-MAP-01 `Application` alone in the root package.
- SP-MAP-02 One flat package per domain; each kind of code in its file.
- SP-MAP-03 Shared code in `shared/`, configuration in `config/`, no business rules there.
- SP-MAP-04 Tests in the package of the class; `ModularityTests` present.
- SP-NAM-01 Singular lowercase packages; role suffixes.
- SP-NAM-02 `<Name>Request` / `<Name>Response`.
- SP-LAY-03 Records in and out of controllers and public service methods, never entities.
- SP-LAY-04 No web types in services.
- SP-PAT-02 Bodies are records.
- SP-PAT-03 Exceptions from `shared/`; one `ProblemDetail` handler; no `try/catch` for errors in controllers.
- SP-PAT-04 `@Valid` with constraints on request records.
- SP-PAT-05 `@Transactional` on service methods only.
- SP-CON-01 Frontend types follow the changed records.
- SP-CHO-01 Java version follows the project.
- SP-CHO-02 Build follows the project.
- SP-CHO-03 Data access behind the repository.
- SP-CHO-04 Lombok only where the project already uses it.
- SP-CHO-05 Formatter follows the project.
- SP-CHO-06 Tests follow the project's existing ones.
- SP-PRO-01 No build configuration changed unasked.
- SP-PRO-02 No applied migration edited.

## Toolchains
| Tool | Detect | Commands |
|---|---|---|
| Maven wrapper | `pom.xml` + `mvnw` | `./mvnw ...` |
| Maven | `pom.xml`, no `mvnw` | `mvn ...` (`checks/maven.py` picks it) |
| Gradle | `build.gradle(.kts)` | not supported yet |
