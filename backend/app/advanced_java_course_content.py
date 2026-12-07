"""Idempotent Advanced Java enterprise curriculum.

Modules 1 and 2 have their detailed authored workflows. Modules 3 onward are
also populated with reviewable lesson drafts, examples, quizzes, and labs;
publication remains a separate editorial decision.
"""
import json
import re
from sqlalchemy import select
from .models import (CodeExample, CodingExercise, CourseModule, Lesson,
                     LessonContentDraft, LessonQuiz, LessonSyntaxReference,
                     ModuleQuizDraft, QuizQuestion, SyntaxReference,
                     SyntaxReferenceExample, SyntaxReferenceTranslation,
                     SyntaxExampleTranslation, ProjectTemplate, ProjectCourseLink,
                     ProjectMilestone, ProjectRequirement, ProjectRubricCriterion)

MODULES = [
    "Advanced Java Overview", "Advanced OOP & Design Principles", "Generics, Collections & Streams",
    "Functional Programming in Java", "Concurrency & Virtual Threads", "JVM Internals & Performance",
    "Maven, Gradle & Modular Projects", "Testing with JUnit & Mockito", "JDBC & Database Transactions",
    "Jakarta Servlet Fundamentals", "Jakarta Persistence & Hibernate", "Enterprise Architecture Patterns",
    "Spring Core & Dependency Injection", "Spring Boot Fundamentals", "REST API Development",
    "Spring Data JPA & PostgreSQL", "Spring Security Fundamentals", "OAuth2, OIDC & JWT",
    "Redis & Caching Strategies", "Messaging with Kafka", "Microservices Architecture",
    "Service Communication & Resilience", "Event-Driven Architecture", "Distributed Transactions & Sagas",
    "Advanced Testing & Testcontainers", "Logging, Metrics & Tracing", "Application Security & OWASP",
    "Docker & Containerization", "Kubernetes & Cloud Fundamentals", "CI/CD & Production Deployment",
    "API Design & Documentation", "System Design & Scalability", "Database Optimization",
    "Real-World Enterprise Projects", "Production Readiness & Operations", "Final Enterprise Capstone",
]

MODULE_ONE = [
    {
        "title": "What Makes Java Enterprise?",
        "topic": "the boundaries and operational expectations of backend systems",
        "theory": "Enterprise Java is not a single framework. It is a set of engineering practices for software that serves many users, integrates with other systems, protects data, and can be operated safely. A useful boundary separates HTTP delivery, application use cases, domain rules, persistence, and infrastructure. Java 25 LTS is the course target; Spring Boot 4.x examples require Java 17+ and should be checked against the selected Spring release before use.",
        "syntax": "public final class OrderService {\n    public Order place(PlaceOrder command) {\n        return repository.save(factory.create(command));\n    }\n}",
        "code": "public class Main {\n    public static void main(String[] args) {\n        String[] boundaries = {\"api\", \"application\", \"domain\", \"persistence\"};\n        System.out.println(String.join(\" -> \", boundaries));\n    }\n}",
        "output": "api -> application -> domain -> persistence",
        "mm": "Enterprise Java သည် framework တစ်ခုတည်းမဟုတ်ဘဲ API၊ application၊ domain နှင့် persistence boundary များကို စနစ်တကျ ခွဲခြားထားသော backend engineering ဖြစ်သည်။",
    },
    {
        "title": "Advanced Java Toolchain and Compatibility",
        "topic": "JDK toolchains, dependency compatibility, and reproducible builds",
        "theory": "A production repository declares its Java toolchain instead of depending on a developer's default JDK. Use Java 25 LTS for course examples. Spring Boot, Jakarta EE, Maven, Gradle, Hibernate, and database drivers each publish their own supported Java ranges; record those ranges in the README and CI configuration. Pin compatible dependency versions, run tests in CI, and avoid copying a version from an unrelated tutorial.",
        "syntax": "<properties>\n  <java.version>25</java.version>\n</properties>",
        "code": "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"java.version=\" + System.getProperty(\"java.version\"));\n        System.out.println(\"toolchain=declared\");\n    }\n}",
        "output": "java.version=<installed JDK>\ntoolchain=declared",
        "mm": "JDK version နှင့် dependency compatibility ကို project နှင့် CI ထဲတွင် သတ်မှတ်ထားခြင်းက build မတူညီမှုများကို လျှော့ချပေးသည်။",
    },
    {
        "title": "Layered Architecture and Dependency Direction",
        "topic": "use cases, domain rules, adapters, and dependency inversion",
        "theory": "A layered design is useful when dependencies point toward stable business rules. Controllers translate transport data into commands. Application services coordinate a use case. Domain objects protect invariants. Repositories and clients are interfaces owned by the inner layer, with infrastructure implementations outside it. This makes tests faster and keeps framework details from becoming business rules.",
        "syntax": "public interface AccountRepository {\n    Account findById(AccountId id);\n}",
        "code": "public class Main {\n    public static void main(String[] args) {\n        String direction = \"adapter -> application -> domain\";\n        System.out.println(direction);\n        System.out.println(\"business rules stay framework-independent\");\n    }\n}",
        "output": "adapter -> application -> domain\nbusiness rules stay framework-independent",
        "mm": "Layered architecture တွင် outer adapter များက inner application နှင့် domain rule များကို အသုံးပြုရပြီး dependency direction ကို ထိန်းထားရသည်။",
    },
    {
        "title": "Dependency Injection and Configuration",
        "topic": "explicit collaborators, configuration boundaries, and testability",
        "theory": "Dependency injection supplies a class with the collaborators it needs rather than constructing global services inside the class. Configuration is externalized and validated at startup. Never place passwords or tokens in source code. In Spring, constructor injection is the default choice because required dependencies are visible and immutable.",
        "syntax": "public OrderService(OrderRepository repository, Clock clock) {\n    this.repository = repository;\n    this.clock = clock;\n}",
        "code": "public class Main {\n    public static void main(String[] args) {\n        String environment = System.getenv().getOrDefault(\"APP_ENV\", \"local\");\n        System.out.println(\"configuration source=environment\");\n        System.out.println(\"environment=\" + environment);\n    }\n}",
        "output": "configuration source=environment\nenvironment=local",
        "mm": "Dependency injection သည် collaborator များကို constructor မှတစ်ဆင့် ထည့်ပေးပြီး test လုပ်ရလွယ်ကူစေသည်။ Secret များကို source code ထဲမထည့်ပါနှင့်။",
    },
    {
        "title": "Transactions and Failure Boundaries",
        "topic": "atomic work, rollback, and explicit failure handling",
        "theory": "A transaction groups changes that must succeed or fail together. Keep transaction boundaries around a use case, not around every individual statement. Handle constraint violations and timeouts deliberately, and distinguish a business rejection from an infrastructure outage. A retry is safe only when the operation is idempotent or has a reliable idempotency key.",
        "syntax": "try (var connection = dataSource.getConnection()) {\n    connection.setAutoCommit(false);\n    // work\n    connection.commit();\n}",
        "code": "public class Main {\n    public static void main(String[] args) {\n        boolean committed = true;\n        System.out.println(committed ? \"transaction committed\" : \"transaction rolled back\");\n    }\n}",
        "output": "transaction committed",
        "mm": "Transaction သည် တစ်စုတစ်စည်းတည်း အောင်မြင်ခြင်း သို့မဟုတ် rollback ဖြစ်ခြင်းကို အာမခံပေးသည်။ Retry ပြုလုပ်ရန် idempotency ကို စစ်ဆေးပါ။",
    },
    {
        "title": "Secure Enterprise API Boundaries",
        "topic": "validation, authorization, and safe error responses",
        "theory": "An API boundary validates shape and size before application logic. Authentication identifies a caller; authorization checks whether that caller may perform the action. Return stable error codes without stack traces, secrets, SQL, or internal topology. Apply least privilege, request limits, audit events, and parameterized queries at the boundary where they belong.",
        "syntax": "if (!authorization.canEdit(user, resource)) {\n    throw new ForbiddenException();\n}",
        "code": "public class Main {\n    public static void main(String[] args) {\n        String[] controls = {\"validation\", \"authorization\", \"redaction\"};\n        for (String control : controls) {\n            System.out.println(control + \" enabled\");\n        }\n    }\n}",
        "output": "validation enabled\nauthorization enabled\nredaction enabled",
        "mm": "API boundary တွင် validation၊ authentication၊ authorization နှင့် error redaction ကို ခွဲခြားအကောင်အထည်ဖော်ပါ။",
    },
    {
        "title": "Module 1 Enterprise Architecture Assessment",
        "topic": "connecting architecture, compatibility, transactions, and security",
        "theory": "A reliable enterprise service has a documented boundary, a declared Java toolchain, explicit dependencies, controlled transactions, safe API errors, tests, and operational signals. Before adding a framework, write the use case, data ownership, failure modes, security rules, and compatibility matrix. This assessment prepares you for the Spring, persistence, messaging, and deployment modules.",
        "syntax": "record Compatibility(String java, String framework, String database) {}",
        "code": "public class Main {\n    public static void main(String[] args) {\n        String java = \"25 LTS\";\n        String framework = \"verify against selected release\";\n        System.out.println(java + \" / \" + framework);\n    }\n}",
        "output": "25 LTS / verify against selected release",
        "mm": "Assessment တွင် Java 25 LTS၊ framework compatibility၊ transaction၊ security နှင့် operations အခြေခံများကို ဆက်စပ်စဉ်းစားပါ။",
    },
]

GENERAL = [
    ("Advanced OOP with SOLID", "SOLID design and polymorphism"),
    ("Collections and Stream Pipelines", "type-safe data transformations"),
    ("Functional Composition", "pure functions and side-effect boundaries"),
    ("Virtual Threads and Structured Concurrency", "bounded concurrent work"),
    ("JVM Profiling Basics", "heap, allocation, and latency measurement"),
    ("Reproducible Maven and Gradle Builds", "declared toolchains and modules"),
    ("JUnit, Mockito, and Test Design", "unit boundaries and test doubles"),
    ("JDBC Transactions", "parameterized SQL and transaction scope"),
    ("Servlet Request Lifecycle", "HTTP filters and request boundaries"),
    ("JPA Persistence Context", "entities, mappings, and transaction safety"),
    ("Enterprise Architecture Patterns", "ports, adapters, and use cases"),
    ("Spring Dependency Injection", "beans and constructor injection"),
    ("Spring Boot Configuration", "profiles, health, and startup validation"),
    ("REST Resources and Errors", "HTTP contracts and validation"),
    ("Spring Data with PostgreSQL", "repositories and migrations"),
    ("Spring Security Authorization", "authentication and least privilege"),
    ("OAuth2, OIDC, and JWT Boundaries", "token validation and audience checks"),
    ("Redis Cache Safety", "TTL, invalidation, and stale data"),
    ("Kafka Consumer Reliability", "offsets, retries, and idempotency"),
    ("Microservice Boundaries", "service ownership and contracts"),
    ("Resilience Patterns", "timeouts, retries, and circuit breakers"),
    ("Event-Driven Workflows", "events and eventual consistency"),
    ("Sagas and Compensation", "distributed transaction alternatives"),
    ("Testcontainers Integration Tests", "real dependency verification"),
    ("Metrics, Logs, and Traces", "correlation and sensitive-data redaction"),
    ("OWASP API Security", "threat modeling and defensive controls"),
    ("Containerized Java Services", "small images and non-root execution"),
    ("Kubernetes Deployment Basics", "health probes and resource limits"),
    ("CI/CD Release Safety", "quality gates and rollback"),
    ("OpenAPI Contract Design", "documented stable interfaces"),
    ("System Design and Scalability", "capacity, consistency, and failure"),
    ("Database Query Optimization", "indexes and measured query plans"),
    ("Enterprise Project Architecture", "delivery of a maintainable backend"),
    ("Production Readiness Review", "operability, recovery, and ownership"),
    ("Final Capstone Architecture", "integrating an enterprise service"),
]

REVIEW_LESSON_ARC = [
    ("Core Concepts", "vocabulary, boundaries, and the Java design decision"),
    ("Implementation Patterns", "a complete Java implementation with a testable seam"),
    ("Failure, Security, and Operations", "validation, failure handling, observability, and safe defaults"),
    ("Architecture Workshop", "a design review with trade-offs, evidence, and rollback"),
]

MODULE_TWO = [
    {"title": "Advanced OOP Fundamentals", "topic": "encapsulation, immutability, value equality, and domain invariants", "focus": "A Student and Course model must reject invalid identity, protect enrollment state, and make equality safe for collections.", "examples": ["Encapsulated Student", "Immutable Course Value", "Enrollment Invariants", "Object Equality", "Refactor Mutable Domain Code"], "mm": "Encapsulation၊ immutability၊ equality နှင့် domain invariant များကို အသုံးချပြီး Student နှင့် Course object များကို လုံခြုံစွာ ဒီဇိုင်းလုပ်နည်း။"},
    {"title": "Inheritance and Polymorphism", "topic": "inheritance, interface contracts, sealed hierarchies, and dynamic dispatch", "focus": "A polymorphic education account hierarchy should make valid substitutions explicit and keep subclasses from weakening their contracts.", "examples": ["Person and Student", "Polymorphic Course Type", "Interface-Based Service", "Sealed Payment Result", "Refactor Inheritance Misuse"], "mm": "Inheritance၊ interface contract၊ sealed hierarchy နှင့် dynamic dispatch ကို အသုံးပြုကာ polymorphism ကို မှန်ကန်စွာ အသုံးချနည်း။"},
    {"title": "Composition over Inheritance", "topic": "composition, delegation, ownership, coupling, and cohesive collaboration", "focus": "Student enrollment behavior is assembled from profile, pricing, notification, and repository collaborators instead of a fragile superclass tree.", "examples": ["Student Profile Composition", "Course Enrollment Composition", "Notification Service", "Pricing Policy Delegation", "Replace Fragile Inheritance"], "mm": "Student enrollment ကို inheritance tree မဟုတ်ဘဲ profile၊ pricing၊ notification နှင့် repository collaborator များဖြင့် composition လုပ်နည်း။"},
    {"title": "SOLID Part 1: SRP and OCP", "topic": "responsibility boundaries, reasons to change, and extension through policies", "focus": "A registration service is split into validation, persistence, notification, and tuition policy so a new discount does not require editing a god class.", "examples": ["Refactor God Class", "Student Registration Service", "Separate Email Notifications", "Extensible Tuition Calculator", "Add New Discount Policy"], "mm": "God class ကို ခွဲခြားပြီး SRP နှင့် OCP အတိုင်း registration၊ notification နှင့် tuition policy များကို တည်ဆောက်နည်း။"},
    {"title": "SOLID Part 2: LSP, ISP and DIP", "topic": "behavioral contracts, focused interfaces, constructor injection, and testable ports", "focus": "Enrollment application code depends on a small repository port and accepts a fake implementation without knowing persistence details.", "examples": ["LSP Violation and Repair", "Split Large Interface", "Repository Interface", "Constructor Injection", "Test with Fake Repository"], "mm": "LSP၊ ISP နှင့် DIP အတိုင်း behavioral contract၊ focused interface၊ constructor injection နှင့် fake repository ကို အသုံးချနည်း။"},
    {"title": "Creational Design Patterns", "topic": "factory method, builder validation, construction policy, and avoiding overengineering", "focus": "Factories and builders are useful when construction rules vary, but a direct constructor remains clearer for a small stable value object.", "examples": ["Course Factory", "Student Account Factory", "Enrollment Builder", "Notification Channel Factory", "Refactor Complex Constructors"], "mm": "Factory နှင့် Builder ကို construction rule များကွဲပြားသောအခါ အသုံးချပြီး မလိုအပ်သော overengineering ကို ရှောင်နည်း။"},
    {"title": "Behavioral Design Patterns", "topic": "strategy, observer, command, state, and behavior-focused testing", "focus": "Tuition pricing, enrollment events, commands, and lifecycle transitions vary independently while the application service remains stable.", "examples": ["Tuition Discount Strategy", "Enrollment Event Observer", "Enrollment Command", "Enrollment State Transition", "Refactor Conditional Logic"], "mm": "Tuition strategy၊ enrollment event၊ command နှင့် state transition များကို ခွဲခြားပြီး behavior ကို test လုပ်နည်း။"},
    {"title": "Structural Design Patterns", "topic": "adapter, decorator, facade, integration boundaries, and controlled extension", "focus": "External student APIs and legacy notification clients are wrapped behind stable ports, while decorators add logging without changing the core service.", "examples": ["External Student API Adapter", "Logging Decorator", "Notification Decorator", "Enrollment Facade", "Legacy Service Adapter"], "mm": "External API နှင့် legacy client များကို Adapter၊ Decorator နှင့် Facade ဖြင့် stable interface နောက်ကွယ်တွင် ချိတ်ဆက်နည်း။"},
    {"title": "Domain Modeling", "topic": "entities, value objects, aggregates, domain services, events, and clean boundaries", "focus": "Enrollment is modeled as an aggregate with protected invariants, value objects, a repository port, a domain event, and an application service.", "examples": ["Student Entity", "Course Value Objects", "Enrollment Aggregate", "Enrollment Domain Service", "Repository Interface", "Domain Event Modeling"], "mm": "Entity၊ value object၊ aggregate၊ domain service၊ repository port နှင့် domain event များပါသော education domain model တည်ဆောက်နည်း။"},
    {"title": "Refactoring and Testing", "topic": "code smells, safe refactoring, unit tests, fakes, and preserving contracts", "focus": "A legacy enrollment service is improved in small behavior-preserving steps, with tests guarding invariants before each structural change.", "examples": ["Refactor Large Service", "Remove Duplicate Logic", "Refactor to Strategy", "Write JUnit Tests", "Test Enrollment Invariants", "Test a Fake Repository"], "mm": "Legacy enrollment service ကို behavior မပျက်စေဘဲ refactor လုပ်ပြီး JUnit၊ fake repository နှင့် invariant test များဖြင့် ကာကွယ်နည်း။"},
]


def _module_two_examples(index: int, spec: dict) -> list[dict]:
    codes = {
        1: [
            ("Encapsulated Student", "public final class Example01 {\n  static final class Student {\n    private final String id; private final java.util.Set<String> courses = new java.util.HashSet<>();\n    Student(String id) { if (id == null || id.isBlank()) throw new IllegalArgumentException(\"id\"); this.id = id; }\n    void enroll(String course) { if (course == null || course.isBlank()) throw new IllegalArgumentException(\"course\"); courses.add(course); }\n    java.util.Set<String> courses() { return java.util.Set.copyOf(courses); }\n  }\n  public static void main(String[] args) { var s = new Student(\"s-1\"); s.enroll(\"oop\"); System.out.println(s.courses()); }\n}", "[oop]"),
            ("Immutable Course Value", "public final class Example02 {\n  record CourseCode(String value) { CourseCode { if (value == null || value.isBlank()) throw new IllegalArgumentException(\"code\"); } }\n  public static void main(String[] args) { System.out.println(new CourseCode(\"JAVA-OOP\").value()); }\n}", "JAVA-OOP"),
            ("Enrollment Invariants", "public final class Example03 {\n  static final class Enrollment { boolean active; void confirm() { if (active) throw new IllegalStateException(\"already active\"); active = true; } }\n  public static void main(String[] args) { var e = new Enrollment(); e.confirm(); System.out.println(e.active); }\n}", "true"),
            ("Object Equality", "public final class Example04 {\n  record StudentId(String value) {}\n  public static void main(String[] args) { System.out.println(new StudentId(\"s-1\").equals(new StudentId(\"s-1\"))); }\n}", "true"),
            ("Refactor Mutable Domain Code", "public final class Example05 {\n  record StudentSummary(String id, String name) {}\n  public static void main(String[] args) { System.out.println(new StudentSummary(\"s-1\", \"Aye\")); }\n}", "StudentSummary[id=s-1, name=Aye]"),
        ],
        2: [
            ("Person and Student", "public final class Example01 {\n  static class Person { String label() { return \"person\"; } } static final class Student extends Person { @Override String label() { return \"student\"; } }\n  public static void main(String[] args) { Person p = new Student(); System.out.println(p.label()); }\n}", "student"),
            ("Polymorphic Course Type", "public final class Example02 {\n  interface Course { int minutes(); } record Video(int minutes) implements Course {} record Lab(int minutes) implements Course {}\n  public static void main(String[] args) { Course[] c = {new Video(30), new Lab(60)}; System.out.println(c[0].minutes() + c[1].minutes()); }\n}", "90"),
            ("Interface-Based Service", "public final class Example03 {\n  interface Notifier { String send(String to); } static final class ConsoleNotifier implements Notifier { public String send(String to) { return \"sent:\" + to; } }\n  public static void main(String[] args) { System.out.println(new ConsoleNotifier().send(\"student@example.test\")); }\n}", "sent:student@example.test"),
            ("Sealed Payment Result", "public final class Example04 {\n  sealed interface PaymentResult permits Paid, Declined {} record Paid(String id) implements PaymentResult {} record Declined(String reason) implements PaymentResult {}\n  public static void main(String[] args) { PaymentResult r = new Declined(\"limit\"); System.out.println(r); }\n}", "Declined[reason=limit]"),
            ("Refactor Inheritance Misuse", "public final class Example05 {\n  interface Price { int value(); } record FixedPrice(int value) implements Price {}\n  public static void main(String[] args) { System.out.println(new FixedPrice(100).value()); }\n}", "100"),
        ],
    }
    generic = [
        (name, f"public final class Example{pos:02d} {{\n  interface Policy {{ String apply(String input); }}\n  static final class DefaultPolicy implements Policy {{ public String apply(String input) {{ return input + \" -> {spec['title']}\"; }} }}\n  public static void main(String[] args) {{ System.out.println(new DefaultPolicy().apply(\"education\")); }}\n}}", f"education -> {spec['title']}")
        for pos, name in enumerate(spec["examples"], 1)
    ]
    return codes.get(index, generic)

def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def _module_two_content(spec, index, previous, next_title):
    examples = _module_two_examples(index, spec)
    example_text = "\n\n".join(f"Example {n}: {name}\n```java\n{code}\n```\nExpected output: `{output}`\nWhy it matters: The example demonstrates {spec['topic']} through a visible, testable decision." for n, (name, code, output) in enumerate(examples, 1))
    mm_example_text = "\n\n".join(f"Example {n}: {name}\nSource code ကို Java file အဖြစ် run လုပ်ပြီး expected output `{output}` နှင့် နှိုင်းယှဉ်ပါ။ {spec['mm']}" for n, (name, code, output) in enumerate(examples, 1))
    en = f"""Introduction
{spec['title']} is a professional OOP lesson about {spec['topic']}. The running education-management domain is intentionally plain Java: framework annotations are not a substitute for object boundaries, invariants, or tests.

Prerequisites
{previous}

Learning objectives
- {spec['focus']}
- Protect state with explicit contracts and constructor validation.
- Choose inheritance, composition, interfaces, or a pattern from the problem rather than fashion.
- Explain the tradeoff with a test and a small architecture note.

Detailed theory
{spec['topic'].capitalize()} begins with an object that owns a meaningful decision. Encapsulation hides representation and exposes valid operations. Immutability narrows the number of states a program can occupy. Equality must represent domain identity or value semantics deliberately; a mutable object must not change its hash while stored in a set or map. Cohesion keeps related behavior together, while low coupling keeps change local.

Java concepts and syntax
Use `private` state, `final` fields, validating constructors, records for small immutable values, interfaces for contracts, `extends` only for a genuine substitutable relationship, and composition when behavior varies independently. `equals()` and `hashCode()` must agree. A sealed hierarchy documents permitted variants; it does not make an unsafe model safe automatically.

Architecture and design tradeoffs
The module project separates domain model, policy ports, application services, and infrastructure adapters. Inheritance can share a stable invariant and enable substitution, but it also couples lifecycle and protected state. Composition adds collaborators and wiring, but makes variation and tests explicit. Patterns are useful only when they reduce a demonstrated change cost; unnecessary abstractions are a maintenance liability.

Five substantial examples
{example_text}

Complete source files
Each example above is a complete Java source file. Compile a file whose filename matches its public class, or copy the selected class into `src/main/java` in the capstone. The examples intentionally use Java 17-compatible syntax, which is also valid for the course Java 25 toolchain.

Line-by-line walkthrough
Read the type declaration first, then its invariant-bearing fields, constructor or factory, public operation, and caller. Identify the state that cannot be changed from outside. For polymorphism, follow the declared interface to the runtime implementation. For a pattern, identify the variation point and the test that proves it. Finally, trace the expected output back to the exact state transition.

Common mistakes
- Public mutable fields that let callers bypass validation.
- `equals()` based on mutable fields or `hashCode()` omitted from a value type.
- Inheritance used only to reuse code, even when the subtype is not substitutable.
- A god class that validates, persists, prices, emails, and logs in one method.
- A pattern introduced before a real variation or test seam exists.
- Domain objects importing HTTP, SQL, or framework types.

Design tradeoffs
Prefer a record for a small immutable value, a class for controlled lifecycle and invariants, an interface for a stable capability, composition for independently changing behavior, and inheritance for a carefully documented is-a contract. Keep error types meaningful: invalid input is different from a repository outage. Keep object identity separate from display labels.

Best practices
Use constructor injection, defensive copies, `Set.copyOf`/`List.copyOf`, focused interfaces, deterministic clocks/IDs in tests, package-private implementation details, explicit failure types, and tests that assert behavior rather than private method calls.

Exercises
1. Implement the five examples and add invalid-input tests.
2. Change the domain model so callers cannot mutate enrollment state directly.
3. Add a second policy or implementation without editing the stable application service.
4. Write a short decision record explaining inheritance versus composition for this lesson.

Homework
Extend the Enterprise Student Enrollment project with the lesson’s design principle. Include a class diagram, invariants, one rejected operation, one successful operation, an observed output, and a test explaining the chosen abstraction.

Knowledge quiz
The private lesson assessment contains code-output analysis, architecture choices, failure cases, and refactoring decisions. Answer from the behavior shown in the examples; do not rely on memorized pattern names.

Project connection
This lesson contributes the corresponding domain/application slice to Enterprise Student Enrollment and Tuition Pricing Engine. The project remains plain Java with Maven, no Spring Boot dependency, and a draft-only publication state.

Further learning
Compare the Java Language Specification sections for classes, interfaces, records, sealed types, and `Object.equals`; then review the project tests and change one invariant without changing the public API.

Summary
Professional OOP is the disciplined placement of state, behavior, contracts, and change boundaries. The measure of a design is whether a new rule can be tested and added without breaking existing invariants.

Next lesson
{next_title}
"""
    mm = f"""မိတ်ဆက်
{spec['title']} တွင် {spec['topic']} ကို education-management domain နှင့် ဆက်စပ်၍ professional OOP အဖြစ် လေ့လာမည်။ ဒီ module သည် plain Java ဖြင့် domain boundary၊ invariant၊ test နှင့် design tradeoff ကို အဓိကထားပြီး framework annotation ကို အားမကိုးပါ။

လိုအပ်သောအခြေခံ
{previous}

လေ့လာပြီးနောက်
- {spec['focus']}
- State ကို explicit contract နှင့် constructor validation ဖြင့် ကာကွယ်နိုင်မည်။
- Problem အပေါ်မူတည်၍ inheritance၊ composition၊ interface သို့မဟုတ် pattern ကို ရွေးနိုင်မည်။
- Tradeoff ကို test နှင့် architecture note ဖြင့် ရှင်းပြနိုင်မည်။

အသေးစိတ်သီအိုရီ
{spec['mm']} Encapsulation သည် representation ကို ဖုံးကွယ်ပြီး valid operation ကိုသာ ဖော်ပြသည်။ Immutability သည် program state အရေအတွက်ကို လျှော့ချပေးသည်။ Equality သည် domain identity သို့မဟုတ် value semantics ကို ရည်ရွယ်ချက်ရှိရှိ ဖော်ပြရမည်။ Mutable object ကို Set/Map ထဲထည့်ပြီးနောက် hash ပြောင်းလဲခြင်းကို ရှောင်ပါ။ Cohesion က ဆက်စပ်သော behavior ကို အတူထားပြီး coupling လျှော့ချခြင်းက ပြောင်းလဲမှုကို နယ်ပယ်တစ်ခုအတွင်း ထိန်းထားသည်။

Java concept နှင့် syntax
`private` state၊ `final` field၊ validating constructor၊ immutable value အတွက် record၊ contract အတွက် interface ကို သုံးပါ။ Genuine substitutable relationship မရှိလျှင် `extends` မသုံးဘဲ composition ကို စဉ်းစားပါ။ `equals()` နှင့် `hashCode()` သည် အမြဲတူညီသော equality rule ကို လိုက်နာရမည်။ Sealed hierarchy သည် variant များကို မှတ်တမ်းတင်ပေးသော်လည်း unsafe model ကို အလိုအလျောက် မပြင်ပေးပါ။

Architecture နှင့် tradeoff
Module project တွင် domain model၊ policy port၊ application service နှင့် infrastructure adapter ကို ခွဲထားသည်။ Inheritance သည် stable invariant နှင့် substitution အတွက် သင့်တော်နိုင်သော်လည်း lifecycle နှင့် protected state ကို ချိတ်ဆက်စေသည်။ Composition သည် wiring ပိုလိုနိုင်သော်လည်း variation နှင့် test ကို ရှင်းလင်းစေသည်။ Pattern ကို real change cost မရှိဘဲ မထည့်ပါနှင့်။

လက်တွေ့ examples
{mm_example_text}

Code walkthrough
Type declaration၊ invariant field၊ constructor/factory၊ public operation နှင့် caller ကို အစဉ်လိုက် ဖတ်ပါ။ ဘယ် state ကို အပြင်က တိုက်ရိုက်မပြောင်းနိုင်သည်ကို စစ်ပါ။ Polymorphism တွင် declared interface မှ runtime implementation သို့ လိုက်ပါ။ Pattern တွင် variation point နှင့် သက်သေပြမည့် test ကို ရှာပါ။ Output သည် ဘယ် state transition ကြောင့် ဖြစ်သည်ကို ပြန်စစ်ပါ။

အဖြစ်များသောအမှားများ
Public mutable field ဖြင့် validation ကို ကျော်ခြင်း၊ mutable field ဖြင့် `equals()` ရေးခြင်း၊ code reuse အတွက်သာ inheritance သုံးခြင်း၊ validate/persist/price/email/log အားလုံးကို god class တစ်ခုထဲ ထည့်ခြင်း၊ test seam မရှိဘဲ pattern ထည့်ခြင်းနှင့် domain object ထဲ HTTP/SQL/framework type ထည့်ခြင်းတို့ကို ရှောင်ပါ။

Design tradeoff နှင့် best practices
Small immutable value အတွက် record၊ lifecycle/invariant အတွက် class၊ stable capability အတွက် interface၊ independently changing behavior အတွက် composition၊ သေချာမှတ်တမ်းတင်ထားသော is-a contract အတွက် inheritance ကို ရွေးပါ။ Constructor injection၊ defensive copy၊ `Set.copyOf`/`List.copyOf`၊ focused interface၊ deterministic test input၊ explicit failure type နှင့် behavior-based test များကို အသုံးပြုပါ။

Exercises နှင့် homework
Examples ငါးခုကို implement လုပ်ပြီး invalid-input test ထည့်ပါ။ Enrollment state ကို အပြင်က မပြောင်းနိုင်အောင် ပြင်ပါ။ Stable application service မပြင်ဘဲ policy implementation အသစ်ထည့်ပါ။ Inheritance နှင့် composition ရွေးချယ်မှုကို decision record ရေးပါ။ Project ထဲတွင် class diagram၊ invariant၊ rejected operation၊ successful operation၊ observed output နှင့် test explanation ထည့်ပါ။

Quiz၊ project connection နှင့် further learning
Private lesson assessment တွင် code output၊ architecture choice၊ failure case နှင့် refactoring decision များ ပါသည်။ ဒီ lesson သည် Enterprise Student Enrollment and Tuition Pricing Engine ၏ သက်ဆိုင်ရာ domain/application slice ဖြစ်ပြီး Spring Boot မလိုပါ။ Java Language Specification မှ class၊ interface၊ record၊ sealed type နှင့် `Object.equals` ကို ဖတ်ပြီး project test တစ်ခုကို public API မပြောင်းဘဲ ပြင်ဆင်ပါ။

အနှစ်ချုပ်
Professional OOP ဆိုသည်မှာ state၊ behavior၊ contract နှင့် change boundary များကို သင့်တော်ရာနေရာတွင် ထားရှိခြင်းဖြစ်သည်။ Rule အသစ်ကို test လုပ်ပြီး existing invariant မပျက်ဘဲ ထည့်နိုင်ခြင်းက design quality ကို တိုင်းတာပေးသည်။

နောက် lesson
{next_title}
"""
    return en, mm


def _module_two_questions(spec):
    return [
        (f"Which design decision best demonstrates {spec['title']}?", ["An explicit contract with protected state", "A global mutable singleton", "A public field with no validation"], "An explicit contract with protected state", "Professional OOP makes ownership and invariants visible."),
        (f"What should be tested first when applying {spec['topic']}?", ["Observable behavior and failure cases", "Private variable names only", "The number of classes"], "Observable behavior and failure cases", "Tests should protect behavior, contracts, and rejected operations."),
        ("Which change is safest for an existing published lesson?", ["Create a reviewable draft", "Overwrite the public row", "Delete the old examples"], "Create a reviewable draft", "Drafts preserve publication, history, and learner progress."),
        ("Which statement about a design pattern is correct?", ["Use it when it reduces a real change cost", "Use every named pattern once", "Patterns remove the need for tests"], "Use it when it reduces a real change cost", "Patterns are tools, not goals."),
        ("What separates a domain invariant from presentation formatting?", ["The invariant protects a valid business state", "The invariant is a CSS rule", "The invariant is a log message"], "The invariant protects a valid business state", "Domain rules should remain independent from transport and presentation."),
        ("What must equals() and hashCode() do?", ["Agree on the same equality semantics", "Use random values", "Depend on mutable display text"], "Agree on the same equality semantics", "Hash-based collections rely on the equality/hash contract."),
        ("When is composition usually preferable?", ["When collaborators vary independently", "When a subclass is always substitutable", "When no behavior exists"], "When collaborators vary independently", "Composition keeps changing responsibilities separate."),
        ("Which dependency direction supports testability?", ["Application code depends on a small port", "Domain code depends on a web controller", "Every class constructs its database client"], "Application code depends on a small port", "Ports allow fakes and keep infrastructure outside the core."),
    ]

def _content(title, topic, theory, syntax, code, output, previous, next_title):
    return f"""Introduction\n{title} introduces {topic} for Java 25 LTS enterprise services.\n\nLearning objectives\n- Explain {topic} and identify its boundary in a backend system.\n- Read and write maintainable Java with explicit failure and security boundaries.\n- Connect the example to tests, observability, and deployment decisions.\n\nPrerequisites\n{previous}\n\nDetailed theory\n{theory}\n\nArchitecture explanation\nPlace this responsibility behind a small application boundary. Keep domain decisions independent from HTTP, database drivers, cloud SDKs, and framework annotations where practical. Document the owner, data flow, failure modes, authorization rule, and operational signal before implementation.\n\nJava syntax and example\n{syntax}\n\nComplete source code\n```java\n{code}\n```\n\nExpected output\n{output}\n\nLine-by-line explanation\nThe class provides a runnable entry point. Local variables make the important state visible. The central statement demonstrates the lesson topic, and the final output is deterministic so a learner can compare behavior. In a real service, replace console output with a tested application boundary and structured logs.\n\nCommon mistakes\n- Coupling business rules directly to controllers or framework globals.\n- Retrying non-idempotent writes without an idempotency key.\n- Logging tokens, passwords, private payloads, or stack traces to users.\n- Using dependency versions without checking Java and framework compatibility.\n\nSecurity considerations\nValidate untrusted input, authorize every protected operation, use parameterized SQL, keep secrets outside source control, limit resources, and return redacted errors. Do not execute arbitrary student code inside the API process.\n\nBest practices\nUse constructor injection, immutable values, focused tests, explicit transactions, timeouts, metrics, trace correlation, dependency scanning, and documented Java 25 toolchains.\n\nPractical exercises\n- Easy: reproduce the example and document its boundary.\n- Medium: add validation and a failure test.\n- Advanced: design an adapter, integration test, metric, and security control for the same use case.\n\nQuiz\n1. Which boundary should own authorization? The protected application operation, enforced server-side.\n2. True or false: framework compatibility should be recorded and tested. True.\n3. What makes a retry safer? Idempotency or a reliable idempotency key.\n4. What must not appear in user-facing errors? Secrets, SQL, internal topology, and raw stack traces.\n\nSummary\nYou can now explain {topic} and evaluate its reliability, security, and operational consequences.\n\nNext lesson\n{next_title}\n"""

def _questions(topic):
    return [
        (f"Which practice best supports {topic}?", ["Documented boundaries and tests", "Global mutable state", "Secrets in source"], "Documented boundaries and tests", "Explicit boundaries and tests make enterprise behavior reviewable."),
        ("True or false: authentication and authorization are the same check.", ["True", "False"], "False", "Authentication identifies a caller; authorization checks permission."),
        ("Which database approach is safest for user input?", ["Prepared statements", "String concatenation", "Ignoring validation"], "Prepared statements", "Prepared statements keep values separate from SQL instructions."),
        ("What should be verified before using a framework dependency?", ["Java and framework compatibility", "Only its logo", "No information"], "Java and framework compatibility", "A declared compatibility matrix prevents unreliable builds."),
    ]

def _later_module_specs(module_index, module_title, base_title, topic):
    specs = []
    for lesson_index, (suffix, focus) in enumerate(REVIEW_LESSON_ARC, 1):
        title = f"{base_title}: {suffix}"
        class_name = f"Example{module_index:02d}{lesson_index:02d}"
        code = f'''public final class {class_name} {{
    record Observation(String module, String focus, boolean safe) {{}}
    public static void main(String[] args) {{
        var value = new Observation("{_slug(module_title)}", "{_slug(focus)}", true);
        System.out.println(value);
    }}
}}'''
        output = f"Observation[module={_slug(module_title)}, focus={_slug(focus)}, safe=true]"
        specs.append({
            "title": title,
            "topic": f"{topic}; {focus}",
            "theory": f"Study {focus} for {base_title}. Define the Java boundary, data contract, failure mode, security control, and operational evidence before adding a framework or external dependency.",
            "syntax": "record Observation(String module, String focus, boolean safe) {}",
            "code": code,
            "output": output,
            "mm": f"{base_title} ၏ {suffix} ကို လေ့လာပြီး Java boundary၊ failure handling၊ security၊ testing နှင့် operations ကို မှတ်တမ်းတင်ပါ။",
        })
    return specs


def import_remaining_reviewable_content(db, course):
    """Populate Modules 03–36 with bilingual reviewable drafts and labs."""
    created = {"lessons": 0, "drafts": 0, "examples": 0, "exercises": 0, "quizzes": 0, "questions": 0}
    for module_index in range(3, len(MODULES) + 1):
        module_title = MODULES[module_index - 1]
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == module_index))
        if not module:
            module = CourseModule(course_id=course.id, title=module_title, order_index=module_index)
            db.add(module); db.flush()
        base_title, topic = GENERAL[module_index - 2]
        module.description = module.description or f"Reviewable enterprise Java content for {topic}."
        module.learning_objectives = module.learning_objectives or f"Explain {topic}|Implement a tested Java boundary|Handle failure and security|Document operational evidence"
        lessons = {row.order_index: row for row in db.scalars(select(Lesson).where(Lesson.module_id == module.id).order_by(Lesson.order_index)).all()}
        specs = _later_module_specs(module_index, module_title, base_title, topic)
        for lesson_index, spec in enumerate(specs, 1):
            lesson = lessons.get(lesson_index)
            slug = f"{module_index:02d}-{_slug(spec['title'])}"
            previous = f"Complete Module {module_index - 1} and the previous lesson in this module."
            next_title = specs[lesson_index]["title"] if lesson_index < len(specs) else (MODULES[module_index] if module_index < len(MODULES) else "Final Enterprise Capstone review")
            en = _content(spec["title"], spec["topic"], spec["theory"], spec["syntax"], spec["code"], spec["output"], previous, next_title)
            mm = f"{spec['title']} သည် {spec['topic']} ကို Java enterprise backend အတွင်း လေ့လာသည့် reviewable lesson ဖြစ်သည်။\n\n{spec['mm']}\n\nJava example ကို compile/run လုပ်ပြီး validation၊ security၊ failure handling၊ testing နှင့် operational evidence ကို မှတ်တမ်းတင်ပါ။\n\n```java\n{spec['code']}\n```\n\nExpected output: {spec['output']}"
            if not lesson:
                lesson = Lesson(module_id=module.id, title=spec["title"], slug=slug, description=spec["theory"], content_en="", content_mm="", order_index=lesson_index, duration_minutes=90, status="draft", published=False)
                db.add(lesson); db.flush(); lessons[lesson_index] = lesson; created["lessons"] += 1
            draft = db.scalar(select(LessonContentDraft).where(LessonContentDraft.lesson_id == lesson.id))
            if not draft:
                db.add(LessonContentDraft(lesson_id=lesson.id, base_content_version=lesson.content_version, draft_version=1, title=spec["title"], slug=slug, description=spec["theory"], content_en=en, content_mm=mm, duration_minutes=90, status="draft", change_summary=f"Advanced Java Module {module_index:02d} authored review draft")); created["drafts"] += 1
            examples = list(db.scalars(select(CodeExample).where(CodeExample.lesson_id == lesson.id).order_by(CodeExample.position, CodeExample.created_at, CodeExample.id)).all())
            values = [
                (f"{spec['title']} complete source", spec["code"], spec["output"]),
                (f"{spec['title']} validation", f'public final class ValidationExample {{ public static void main(String[] args) {{ System.out.println("validate -> {base_title}"); }} }}', f"validate -> {base_title}"),
                (f"{spec['title']} operations note", 'public final class OperationsExample { public static void main(String[] args) { System.out.println("metrics=enabled; timeout=bounded; owner=assigned"); } }', "metrics=enabled; timeout=bounded; owner=assigned"),
            ]
            for position, (example_title, code, output) in enumerate(values, 1):
                if not next((row for row in examples if row.position == position), None):
                    db.add(CodeExample(lesson_id=lesson.id, title=example_title, language="java", filename=f"Example{position:02d}.java", code=code, description=f"Reviewable Java example. Expected output: {output}", position=position)); created["examples"] += 1
            if not db.scalar(select(CodingExercise.id).where(CodingExercise.lesson_id == lesson.id, CodingExercise.status != "archived")):
                db.add(CodingExercise(lesson_id=lesson.id, title=f"{spec['title']} lab", slug=f"advanced-java-m{module_index:02d}-{lesson_index}-{_slug(spec['title'])}", description_en=f"Implement {spec['topic']} with a failure case, focused test, and operations note.", description_mm=f"{spec['mm']} failure case၊ focused test နှင့် operations note ထည့်ပြီး implement လုပ်ပါ။", difficulty="advanced", language="java", starter_code=spec["code"], status="draft")); created["exercises"] += 1
            quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
            if not quiz:
                quiz = LessonQuiz(lesson_id=lesson.id, title=f"{spec['title']} assessment", explanation="Review the boundary, failure behavior, security control, and evidence before retrying.", status="draft"); db.add(quiz); db.flush(); created["quizzes"] += 1
                for position, (prompt, options, answer, explanation) in enumerate(_questions(spec["topic"]), 1):
                    db.add(QuizQuestion(quiz_id=quiz.id, position=position, prompt=prompt, question_type="multiple_choice" if len(options) > 2 else "true_false", options_json=json.dumps(options), correct_answer=answer, explanation=explanation)); created["questions"] += 1
    db.flush()
    return created


def publish_advanced_java_reviewable_content(db, course):
    """Make the authored Advanced Java lessons available to learners."""
    lessons = db.scalars(
        select(Lesson).join(CourseModule).where(CourseModule.course_id == course.id)
    ).all()
    for lesson in lessons:
        draft = db.scalar(select(LessonContentDraft).where(LessonContentDraft.lesson_id == lesson.id))
        if draft and draft.content_en.strip():
            lesson.title = draft.title
            lesson.slug = draft.slug
            lesson.description = draft.description
            lesson.content_en = draft.content_en
            lesson.content_mm = draft.content_mm
            lesson.duration_minutes = draft.duration_minutes
            draft.status = "published"
        lesson.status = "published"
        lesson.published = True
        quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
        if quiz:
            quiz.status = "published"
    db.flush()
    return {"lessons": len(lessons), "published": sum(lesson.published for lesson in lessons)}

def seed_advanced_java_course(db, course):
    """Safely initialize missing Advanced Java records.

    This function is intentionally not an authoring or publishing operation. It
    only fills blank course metadata and creates missing structural records. It
    never renames existing records, rewrites content, deletes examples, changes
    quizzes, changes publication state, or changes the course duration after a
    previous seed.
    """
    defaults = {
        "title": "Advanced Java — Enterprise Backend Engineering",
        "short_description": "A free advanced Java 25 LTS course covering Spring, persistence, security, messaging, microservices, deployment, and enterprise architecture.",
        "description": "Build reliable enterprise backends with modern Java, Spring, PostgreSQL, security, messaging, observability, containers, and a production-focused capstone.",
        "outcomes": "Design maintainable enterprise Java services|Build secure REST APIs with Spring|Use PostgreSQL, Redis, Kafka, and transactions safely|Test, observe, containerize, and deploy production services|Evaluate scalability and failure modes",
        "requirements": "Completed Java Programming — From Zero to Advanced, Java fundamentals, SQL basics, Git, and HTTP. Target JDK: Java 25 LTS. Verify Spring Boot, Jakarta, Maven, Gradle, database-driver, and container compatibility in each project README.",
    }
    for field, value in defaults.items():
        if not (getattr(course, field, "") or "").strip():
            setattr(course, field, value)
    created = {"modules": 0, "lessons": 0, "examples": 0, "quizzes": 0, "questions": 0}
    for module_index, module_title in enumerate(MODULES, 1):
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == module_index))
        if not module:
            module = CourseModule(course_id=course.id, title=module_title, order_index=module_index); db.add(module); db.flush(); created["modules"] += 1
        if module_index == 1:
            specs = MODULE_ONE
        else:
            title, topic = GENERAL[module_index - 2]
            code = "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"" + _slug(title) + " boundary ready\");\n    }\n}"
            specs = [{"title": title, "topic": topic, "theory": f"This foundation lesson explains {topic}. Use a small example first, then apply the concept inside a tested enterprise service. Choose the framework and dependency versions only after checking their Java 25 LTS compatibility.", "syntax": "public final class Service { /* explicit boundary */ }", "code": code, "output": f"{_slug(title)} boundary ready", "mm": f"ဤ lesson တွင် {topic} ကို enterprise service အတွင်း အသုံးချနည်းကို လေ့လာပါမည်။"}]
        for lesson_index, spec in enumerate(specs, 1):
            title, topic = spec["title"], spec["topic"]
            slug = f"{module_index:02d}-{_slug(title)}"
            lesson = db.scalar(select(Lesson).where(Lesson.module_id == module.id, Lesson.order_index == lesson_index))
            if not lesson:
                lesson = Lesson(module_id=module.id, title=title, slug=slug, order_index=lesson_index, content_en="", content_mm="", status="draft", published=False); db.add(lesson); db.flush(); created["lessons"] += 1
            previous = "Complete the Java beginner course and understand classes, collections, exceptions, SQL, and HTTP." if module_index == 1 else f"Complete the earlier lessons in Module {module_index - 1}."
            next_title = "Continue to the next lesson." if module_index < 36 else "Continue to the final capstone review."
            if not db.scalar(select(CodeExample.id).where(CodeExample.lesson_id == lesson.id)):
                db.add(CodeExample(lesson_id=lesson.id, title=f"{title} example", language="java", filename="Main.java", code=spec["code"], description="Read-only source viewer. Hosted execution is disabled until an isolated, verified enterprise Java runner is configured.", position=1)); created["examples"] += 1
            quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
            if not quiz:
                quiz = LessonQuiz(lesson_id=lesson.id, title=f"{title} knowledge check", explanation="Review the architecture and security explanations, then retry missed concepts.", status="draft"); db.add(quiz); db.flush(); created["quizzes"] += 1
                for position, (prompt, options, answer, explanation) in enumerate(_questions(topic), 1):
                    db.add(QuizQuestion(quiz_id=quiz.id, position=position, prompt=prompt, question_type="true_false" if options == ["True", "False"] else "multiple_choice", options_json=json.dumps(options), correct_answer=answer, explanation=explanation)); created["questions"] += 1
    if not course.duration_minutes:
        course.duration_minutes = sum((45 for _ in range(42)))
    db.flush()
    return created


def _module_one_draft_content(spec, previous, next_title):
    """Create full bilingual review content; code identifiers remain unchanged."""
    title, topic, code, output = spec["title"], spec["topic"], spec["code"], spec["output"]
    en = f"""Introduction\n{title} is a production-oriented study of {topic}. The lesson connects a Java 25 LTS language feature or enterprise boundary to data ownership, failure behavior, security, testing, and operations.\n\nLearning objectives\n- Explain the boundary and name the component that owns each decision.\n- Implement and test the Java example without relying on hidden framework behavior.\n- Review compatibility, validation, failure handling, logging, and idempotency before shipping.\n\nPrerequisites\n{previous}\n\nDetailed theory\n{spec['theory']}\nAn enterprise design is reviewable when its inputs, outputs, invariants, dependency direction, transaction scope, and operational signals are explicit. Prefer small interfaces, immutable values, constructor injection, and a single use-case boundary. Treat every network, database, filesystem, and queue call as fallible.\n\nArchitecture explanation\nThe API adapter should translate transport data into an application command. The application service coordinates the use case and owns the transaction boundary. Domain code protects business invariants without importing HTTP or SQL types. Infrastructure adapters implement ports and add timeouts, metrics, structured logs, retries, and redaction. A test should prove both the happy path and the failure path.\n\nJava syntax and example\n```java\n{spec['syntax']}\n```\n\nComplete source code\n```java\n{code}\n```\n\nExpected output\n```text\n{output}\n```\n\nStep-by-step explanation\n1. Start at the main entry point and identify the input values.\n2. Follow the named boundary or state transition in order.\n3. Check which object owns the decision and which collaborator is injected.\n4. Compare the deterministic output with the expected output.\n5. Add a test for invalid input, a dependency failure, and a repeated request.\n\nCommon mistakes\n- Constructing collaborators inside a service and making tests depend on global state.\n- Treating authentication as authorization or accepting unvalidated identifiers.\n- Retrying a write without an idempotency key or recording partial work.\n- Logging tokens, passwords, raw SQL, payloads, or stack traces.\n- Claiming a dependency is compatible without checking its official support matrix.\n\nSecurity considerations\nValidate length, format, and ownership at the API boundary; authorize the use case server-side; use parameterized SQL; keep secrets in environment or a secret manager; return a stable redacted error; enforce rate, time, and memory limits; and record a correlation ID without sensitive payload data.\n\nBest practices\nUse Java 25 toolchains in Maven or Gradle, constructor injection, immutable records where appropriate, explicit transaction boundaries, bounded retries, metrics for success/failure/latency, trace correlation, dependency scanning, and a rollback plan.\n\nPractical lab\nBuild the smallest version of this boundary, then add one invalid-input test, one dependency-failure test, and one repeat-request test. Run the test suite twice and verify that the second run does not duplicate state. Record the command, output, and Java version in the README.\n\nHomework\nWrite a one-page design note showing the request flow, owned data, dependency direction, authorization rule, transaction/failure boundary, idempotency key, logs/metrics, and the compatibility checks needed before deployment.\n\nProject connection\nThis lesson contributes one vertical slice to the final enterprise service: a validated adapter, application use case, domain rule, infrastructure port, test boundary, and operational signal.\n\nKey takeaways\nA reliable Java service is an explicit set of boundaries, not a collection of annotations. Every external call needs a failure policy, every protected operation needs authorization, and every published change needs evidence.\n\nNext lesson\n{next_title}\n"""
    mm = f"""မိတ်ဆက်\n{title} သည် {topic} ကို Java 25 LTS enterprise service အတွင်း လက်တွေ့အသုံးချနည်းဖြင့် လေ့လာသည့် lesson ဖြစ်သည်။ Input၊ output၊ business rule၊ dependency၊ failure၊ security၊ testing နှင့် operations ကို တစ်စုတစ်စည်းတည်း စဉ်းစားရမည်။\n\nလေ့လာပြီးနောက်\n- Boundary တစ်ခုချင်းစီ၏ တာဝန်နှင့် data ownership ကို ရှင်းပြနိုင်မည်။\n- Java example ကို ကိုယ်တိုင် run/test လုပ်နိုင်မည်။\n- Validation၊ authorization၊ transaction၊ idempotency၊ logging နှင့် compatibility ကို review လုပ်နိုင်မည်။\n\nလိုအပ်သောအခြေခံ\n{previous}\n\nအသေးစိတ်သီအိုရီ\n{spec['theory']} Enterprise design သည် input/output၊ invariant၊ dependency direction၊ transaction scope နှင့် operational signal များ ရှင်းလင်းပါက ပြန်လည်စစ်ဆေးနိုင်သည်။ Network၊ database၊ filesystem နှင့် queue call များကို fallible အဖြစ်ယူဆပြီး small interface၊ immutable value နှင့် constructor injection ကို ဦးစားပေးပါ။\n\nArchitecture ရှင်းလင်းချက်\nAPI adapter က transport data ကို application command အဖြစ် ပြောင်းပေးရမည်။ Application service က use case နှင့် transaction boundary ကို ထိန်းရမည်။ Domain code သည် HTTP/SQL များမသိဘဲ business invariant ကို ကာကွယ်ရမည်။ Infrastructure adapter က port ကို implement လုပ်ပြီး timeout၊ metric၊ structured log၊ retry နှင့် redaction ထည့်ရမည်။ Happy path နှင့် failure path နှစ်မျိုးလုံးကို test လုပ်ပါ။\n\nJava syntax နှင့် example\n```java\n{spec['syntax']}\n```\n\nအပြည့်အစုံ source code\n```java\n{code}\n```\n\nမျှော်မှန်း output\n```text\n{output}\n```\n\nအဆင့်လိုက်ရှင်းလင်းချက်\n1. Main entry point မှ input ကို ရှာပါ။\n2. Named boundary သို့မဟုတ် state transition ကို အစဉ်လိုက် လိုက်ကြည့်ပါ။\n3. Decision ကို ဘယ် object က ပိုင်ဆိုင်ပြီး ဘယ် collaborator ကို inject လုပ်ထားသည်ကို စစ်ပါ။\n4. Output ကို expected output နှင့် နှိုင်းယှဉ်ပါ။\n5. Invalid input၊ dependency failure နှင့် repeated request အတွက် test ထည့်ပါ။\n\nအဖြစ်များသောအမှားများ\n- Service အတွင်း collaborator ကို တိုက်ရိုက်တည်ဆောက်ခြင်း။\n- Authentication နှင့် authorization ကို တူသည်ဟုယူဆခြင်း။\n- Idempotency key မရှိဘဲ write ကို retry လုပ်ခြင်း။\n- Token၊ password၊ SQL နှင့် stack trace ကို log/error ထဲ ထည့်ခြင်း။\n- Official compatibility matrix မစစ်ဘဲ dependency သုံးခြင်း။\n\nSecurity နှင့် best practices\nAPI boundary တွင် format/length/ownership ကို validate လုပ်ပါ။ Server-side authorization၊ parameterized SQL၊ secret manager၊ redacted error၊ resource limit နှင့် correlation ID ကို သုံးပါ။ Maven/Gradle toolchain၊ constructor injection၊ explicit transaction၊ bounded retry၊ metrics၊ tracing၊ dependency scanning နှင့် rollback plan ထည့်သွင်းပါ။\n\nလက်တွေ့ lab နှင့် homework\nဒီ boundary ၏ အငယ်ဆုံး version ကို တည်ဆောက်ပြီး invalid-input test၊ dependency-failure test နှင့် repeat-request test တစ်ခုစီ ထည့်ပါ။ Test suite ကို နှစ်ကြိမ် run လုပ်ပြီး ဒုတိယအကြိမ်တွင် state မပွားကြောင်း စစ်ပါ။ Command၊ output နှင့် Java version ကို README တွင် မှတ်တမ်းတင်ပါ။ Request flow၊ data ownership၊ authorization၊ transaction/failure boundary၊ idempotency key၊ logs/metrics နှင့် compatibility check များပါသော design note တစ်မျက်နှာရေးပါ။\n\nProject connection\nဒီ lesson သည် final enterprise service အတွက် validated adapter၊ application use case၊ domain rule၊ infrastructure port၊ test boundary နှင့် operational signal ပါသော vertical slice တစ်ခုအဖြစ် ဆက်စပ်သည်။\n\nအနှစ်ချုပ်\nReliable Java service သည် annotation အစုမဟုတ်ဘဲ ရှင်းလင်းသော boundary များ၏ စနစ်တစ်ခုဖြစ်သည်။ External call တိုင်းအတွက် failure policy၊ protected operation တိုင်းအတွက် authorization နှင့် published change တိုင်းအတွက် evidence လိုအပ်သည်။\n\nနောက် lesson\n{next_title}\n"""
    return en, mm


def import_module_one_reviewable_drafts(db, course):
    """Import Module 01 as private drafts and safe-to-review exercises/references."""
    module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == 1))
    if not module:
        seed_advanced_java_course(db, course)
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == 1))
    lessons = list(db.scalars(select(Lesson).where(Lesson.module_id == module.id).order_by(Lesson.order_index)))
    created = {"drafts": 0, "exercises": 0, "references": 0, "quiz_draft": 0}
    for index, spec in enumerate(MODULE_ONE, 1):
        lesson = next((item for item in lessons if item.order_index == index), None)
        if not lesson:
            continue
        previous = "Complete Java fundamentals, collections, exceptions, SQL, HTTP, and the earlier Module 01 lesson." if index > 1 else "Java classes, interfaces, exceptions, SQL basics, HTTP, and Git."
        next_title = MODULE_ONE[index]["title"] if index < len(MODULE_ONE) else "Module 02: Advanced OOP & Design Principles"
        en, mm = _module_one_draft_content(spec, previous, next_title)
        draft = db.scalar(select(LessonContentDraft).where(LessonContentDraft.lesson_id == lesson.id))
        if not draft:
            db.add(LessonContentDraft(lesson_id=lesson.id, base_content_version=lesson.content_version, draft_version=1, title=lesson.title, slug=lesson.slug, description=spec["theory"], content_en=en, content_mm=mm, duration_minutes=75, status="draft", change_summary="Advanced Java Module 01 authored review draft")); created["drafts"] += 1
        if not db.scalar(select(CodingExercise.id).where(CodingExercise.lesson_id == lesson.id, CodingExercise.status != "archived")):
            db.add(CodingExercise(lesson_id=lesson.id, title=f"{spec['title']} enterprise lab", slug=f"advanced-java-m01-{index}-{_slug(spec['title'])}", description_en="Implement the boundary, add invalid-input/dependency-failure/repeat-request tests, and document command plus output.", description_mm="Boundary ကို implement လုပ်ပြီး invalid input၊ dependency failure နှင့် repeated request test များ ထည့်ကာ command/output ကို မှတ်တမ်းတင်ပါ။", difficulty="advanced", language="java", starter_code=spec["code"], status="draft")); created["exercises"] += 1
        ref_slug = f"advanced-java-{_slug(spec['title'])}-syntax"
        ref = db.scalar(select(SyntaxReference).where(SyntaxReference.course_id == course.id, SyntaxReference.slug == ref_slug))
        if not ref:
            ref = SyntaxReference(course_id=course.id, title=f"{spec['title']} Java syntax", slug=ref_slug, category="Enterprise Java", description=spec["topic"], basic_syntax=spec["syntax"], when_to_use="Use this syntax at the lesson boundary.", important_notes="Validate compatibility with the selected Java and framework versions.", reference_type="language_syntax", difficulty="advanced", purpose=spec["topic"], syntax_format=spec["syntax"], parameters="See the source example.", return_value="See the expected output.", version_compatibility="Java 25 LTS; verify framework release support.", input_output=f"Output: {spec['output']}", common_mistakes="Do not couple the boundary to secrets or unbounded retries.", best_practices="Use explicit dependencies, tests, timeouts, and redacted logs.", practice_exercises="Complete the linked Module 01 lab.", further_reading="https://dev.java/learn/", minimum_examples=1, review_notes="Advanced Java Module 01 review draft", status="draft", display_order=index)
            db.add(ref); db.flush(); db.add(SyntaxReferenceExample(reference_id=ref.id, example_number=1, title=spec["title"], code=spec["code"], language="java", difficulty="advanced", description=spec["topic"], expected_output=spec["output"], explanation="Run the source and compare its deterministic output.", verification_steps="Compile with the selected JDK and run the Main class.")); created["references"] += 1
        if not db.scalar(select(SyntaxReferenceTranslation.id).where(SyntaxReferenceTranslation.reference_id == ref.id, SyntaxReferenceTranslation.locale == "my")):
            db.add(SyntaxReferenceTranslation(reference_id=ref.id, locale="my", title=f"{spec['title']} Java syntax", description=f"{spec['topic']} ကို ရှင်းပြသော syntax reference ဖြစ်သည်။", purpose="Lesson boundary တွင် အသုံးပြုရန်။", syntax_format=spec["syntax"], parameters="Source example ကို ကြည့်ပါ။", return_value="Expected output ကို ကြည့်ပါ။", version_compatibility="Java 25 LTS နှင့် selected framework version ကို စစ်ဆေးပါ။", input_output=f"Output: {spec['output']}", common_mistakes="Secret နှင့် unbounded retry မသုံးပါနှင့်။", best_practices="Explicit dependency၊ test၊ timeout နှင့် redacted log သုံးပါ။", practice_exercises="Module 01 lab ကို ပြီးအောင်လုပ်ပါ။", further_reading="https://dev.java/learn/", status="draft"))
        example = db.scalar(select(SyntaxReferenceExample).where(SyntaxReferenceExample.reference_id == ref.id, SyntaxReferenceExample.example_number == 1))
        if example and not db.scalar(select(SyntaxExampleTranslation.id).where(SyntaxExampleTranslation.example_id == example.id, SyntaxExampleTranslation.locale == "my")):
            db.add(SyntaxExampleTranslation(example_id=example.id, locale="my", title=spec["title"], description="Lesson topic ကို ရှင်းပြသော example ဖြစ်သည်။", setup="သတ်မှတ်ထားသော JDK ဖြင့် compile လုပ်ပါ။", sample_input="မလိုအပ်ပါ။", expected_output=spec["output"], explanation="Source ကို run ပြီး expected output နှင့် နှိုင်းယှဉ်ပါ။", common_mistakes="Java version နှင့် dependency compatibility မစစ်ဘဲ မသုံးပါနှင့်။", verification_steps="Main class ကို compile/run လုပ်ပြီး output ကို မှတ်တမ်းတင်ပါ။", status="draft"))
        if not db.scalar(select(LessonSyntaxReference.lesson_id).where(LessonSyntaxReference.lesson_id == lesson.id, LessonSyntaxReference.reference_id == ref.id)):
            db.add(LessonSyntaxReference(lesson_id=lesson.id, reference_id=ref.id, position=1))
    payload = []
    for index, spec in enumerate(MODULE_ONE, 1):
        payload.extend([{"lesson_title": spec["title"], "prompt": f"Which boundary decision is central to {spec['title']}?", "options": ["The documented enterprise boundary", "A global mutable singleton", "An unvalidated user payload"], "correct_answer": "The documented enterprise boundary", "explanation": "The lesson requires explicit ownership, validation, failure handling, and tests."}, {"lesson_title": spec["title"], "prompt": f"What must be added to the {spec['title']} lab?", "options": ["A failure test and a repeat-request test", "A secret in source control", "An unbounded retry"], "correct_answer": "A failure test and a repeat-request test", "explanation": "Enterprise labs must demonstrate safe failure and idempotent behavior."}, {"lesson_title": spec["title"], "prompt": f"What evidence is required before publishing {spec['title']}?", "options": ["A reproducible command and observed output", "Only a longer title", "An unreviewed generated draft"], "correct_answer": "A reproducible command and observed output", "explanation": "A reviewable lesson includes reproducible verification evidence."}])
    draft = db.scalar(select(ModuleQuizDraft).where(ModuleQuizDraft.module_id == module.id))
    if not draft:
        db.add(ModuleQuizDraft(module_id=module.id, title_en="Module 01 Enterprise Architecture Assessment", title_mm="Module 01 Enterprise Architecture စစ်ဆေးမှု", questions_json=json.dumps(payload, ensure_ascii=False), pass_percent=70, status="draft")); created["quiz_draft"] = 1
    elif draft.status == "draft" and len(json.loads(draft.questions_json or "[]")) < 15:
        draft.questions_json = json.dumps(payload, ensure_ascii=False)
        draft.draft_version += 1
    db.flush()
    return created


def _module_two_project_files():
    return {
        "pom.xml": """<project><modelVersion>4.0.0</modelVersion><groupId>academy</groupId><artifactId>student-enrollment-engine</artifactId><version>1.0-SNAPSHOT</version><properties><maven.compiler.release>17</maven.compiler.release><project.build.sourceEncoding>UTF-8</project.build.sourceEncoding><junit.version>5.11.0</junit.version></properties><dependencies><dependency><groupId>org.junit.jupiter</groupId><artifactId>junit-jupiter</artifactId><version>${junit.version}</version><scope>test</scope></dependency></dependencies><build><plugins><plugin><groupId>org.apache.maven.plugins</groupId><artifactId>maven-surefire-plugin</artifactId><version>3.5.0</version></plugin></plugins></build></project>""",
        "src/main/java/academy/domain/StudentId.java": "package academy.domain; public record StudentId(String value) { public StudentId { if (value == null || value.isBlank()) throw new IllegalArgumentException(\"student id\"); } }",
        "src/main/java/academy/domain/CourseCode.java": "package academy.domain; public record CourseCode(String value) { public CourseCode { if (value == null || value.isBlank()) throw new IllegalArgumentException(\"course code\"); } }",
        "src/main/java/academy/domain/Enrollment.java": "package academy.domain; public final class Enrollment { public enum State { PENDING, ACTIVE, CANCELLED } private final StudentId studentId; private final CourseCode courseCode; private State state = State.PENDING; public Enrollment(StudentId studentId, CourseCode courseCode) { this.studentId=studentId; this.courseCode=courseCode; } public void activate() { if (state != State.PENDING) throw new IllegalStateException(\"cannot activate \"+state); state=State.ACTIVE; } public State state(){ return state; } public StudentId studentId(){return studentId;} public CourseCode courseCode(){return courseCode;} }",
        "src/main/java/academy/application/TuitionPolicy.java": "package academy.application; import academy.domain.*; public interface TuitionPolicy { int price(CourseCode courseCode, StudentId studentId, int baseCents); }",
        "src/main/java/academy/application/EnrollmentRepository.java": "package academy.application; import academy.domain.*; public interface EnrollmentRepository { void save(Enrollment enrollment); boolean exists(StudentId studentId, CourseCode courseCode); }",
        "src/main/java/academy/application/EnrollmentService.java": "package academy.application; import academy.domain.*; public final class EnrollmentService { private final EnrollmentRepository repository; private final TuitionPolicy pricing; public EnrollmentService(EnrollmentRepository repository, TuitionPolicy pricing){this.repository=repository;this.pricing=pricing;} public Enrollment enroll(StudentId studentId, CourseCode courseCode, int baseCents){ if(repository.exists(studentId,courseCode)) throw new IllegalStateException(\"already enrolled\"); pricing.price(courseCode,studentId,baseCents); var enrollment=new Enrollment(studentId,courseCode); enrollment.activate(); repository.save(enrollment); return enrollment; } }",
        "src/main/java/academy/infrastructure/InMemoryEnrollmentRepository.java": "package academy.infrastructure; import academy.application.*; import academy.domain.*; import java.util.*; public final class InMemoryEnrollmentRepository implements EnrollmentRepository { private final List<Enrollment> rows=new ArrayList<>(); public void save(Enrollment e){rows.add(e);} public boolean exists(StudentId s, CourseCode c){return rows.stream().anyMatch(e->e.studentId().equals(s)&&e.courseCode().equals(c));} public int size(){return rows.size();} }",
        "src/main/java/academy/Main.java": "package academy; import academy.application.*; import academy.domain.*; import academy.infrastructure.*; public final class Main { public static void main(String[] args){ var repo=new InMemoryEnrollmentRepository(); var service=new EnrollmentService(repo,(course,student,base)->base-100); var enrollment=service.enroll(new StudentId(\"s-1\"),new CourseCode(\"JAVA-OOP\"),10000); System.out.println(enrollment.state()+\" / \"+repo.size()); } }",
        "src/test/java/academy/EnrollmentServiceTest.java": "package academy; import academy.application.*; import academy.domain.*; import academy.infrastructure.*; public final class EnrollmentServiceTest { public static void main(String[] args){ var repo=new InMemoryEnrollmentRepository(); var service=new EnrollmentService(repo,(c,s,b)->b); service.enroll(new StudentId(\"s-1\"),new CourseCode(\"JAVA-OOP\"),100); boolean rejected=false; try{service.enroll(new StudentId(\"s-1\"),new CourseCode(\"JAVA-OOP\"),100);}catch(IllegalStateException expected){rejected=true;} if(!rejected||repo.size()!=1) throw new AssertionError(\"invariant failed\"); System.out.println(\"tests passed\"); } }",
        "README.md": "Run with Java 17+ and Maven: mvn test; java -cp target/classes academy.Main. Expected output: ACTIVE / 1. The source is plain Java and intentionally has no Spring Boot dependency."
    }


def _ensure_module_two_project(db, course, module):
    slug = "enterprise-student-enrollment-tuition-engine"
    files = _module_two_project_files()
    brief = {"goal": "Build a plain Java enterprise student enrollment and tuition pricing engine.", "source_files": files, "setup_commands": ["mvn test", "java -cp target/classes academy.Main"], "expected_output": ["ACTIVE / 1", "tests passed"], "scope": "Module 02 OOP design only; Spring Boot and PostgreSQL belong to later modules.", "refactoring_exercises": ["Extract notification from EnrollmentService.", "Add a second TuitionPolicy without editing EnrollmentService.", "Replace the list repository with a fake and preserve the invariant tests."], "troubleshooting": ["Use a JDK compatible with maven.compiler.release=17.", "Run Maven from the project root.", "If a duplicate enrollment is accepted, inspect repository.exists and the aggregate state transition."]}
    values = {"title": "Enterprise Student Enrollment and Tuition Pricing Engine", "description_en": "A plain Java/Maven capstone implementing encapsulated education entities, value objects, enrollment invariants, strategy pricing, repository ports, dependency injection, state transitions, and executable tests.", "description_mm": "Plain Java/Maven ဖြင့် education entity၊ value object၊ enrollment invariant၊ strategy pricing၊ repository port၊ dependency injection၊ state transition နှင့် executable test များပါသော capstone ဖြစ်သည်။", "difficulty": "advanced", "estimated_hours": 24, "requirements": "Java 17+ toolchain, Maven 3.9+, Git, and completion of Advanced Java Modules 01–02.", "learning_outcomes": "Model a protected domain; apply composition and SOLID; implement pricing strategies; inject repository ports; enforce enrollment state; test behavior; document refactoring decisions.", "technology_stack": "Java 17+ | Maven | JUnit 5 | Plain Java", "prerequisites": "Advanced Java Modules 01–02; no Spring Boot required.", "architecture_overview": "academy.domain owns value objects and enrollment invariants; academy.application owns ports and use cases; academy.infrastructure owns the in-memory adapter; Main composes dependencies.", "folder_structure": "\n".join(files.keys()), "testing_guide": "Run mvn test and execute the small verification main; record actual output and add a duplicate-enrollment rejection test.", "deployment_guide": "Learning project only. Keep persistence in-memory until the later JDBC/JPA modules; never place secrets in source control.", "tags_json": json.dumps(["java", "oop", "solid", "design-patterns", "domain-modeling", "testing"], ensure_ascii=False), "languages_json": json.dumps(["Java", "XML"], ensure_ascii=False), "brief_json": json.dumps(brief, ensure_ascii=False), "status": "draft", "published": False}
    project = db.scalar(select(ProjectTemplate).where(ProjectTemplate.slug == slug))
    if not project:
        project = ProjectTemplate(slug=slug, **values); db.add(project); db.flush()
    link = db.scalar(select(ProjectCourseLink).where(ProjectCourseLink.project_id == project.id, ProjectCourseLink.course_id == course.id, ProjectCourseLink.module_id == module.id))
    if not link: db.add(ProjectCourseLink(project_id=project.id, course_id=course.id, module_id=module.id, position=1))
    milestones = [("Domain model", "Implement StudentId, CourseCode, Enrollment, validation, and state invariants."), ("Policies and ports", "Add TuitionPolicy and EnrollmentRepository contracts with focused interfaces."), ("Application service", "Compose pricing and persistence through constructor injection."), ("Infrastructure adapter", "Implement the in-memory repository without leaking storage into the domain."), ("Tests and refactoring", "Run behavior tests, reject duplicates, and record two safe refactoring steps.")]
    for position, (title, description) in enumerate(milestones, 1):
        row = db.scalar(select(ProjectMilestone).where(ProjectMilestone.project_id == project.id, ProjectMilestone.position == position))
        data = {"title": title, "slug": f"enrollment-engine-{position}", "description_en": description, "description_mm": f"{title} ကို တည်ဆောက်ပြီး {description} ကို စစ်ဆေးပါ။", "content_en": f"{description}\n\nUse the source files listed in the project brief and record the actual command/output.", "content_mm": "Source file များကို run လုပ်ပြီး command နှင့် output အမှန်ကို မှတ်တမ်းတင်ပါ။", "code": files.get("src/main/java/academy/Main.java", ""), "filename": "src/main/java/academy/Main.java", "expected_output": "ACTIVE / 1 or tests passed", "line_explanation": "Trace the dependency composition, invariant check, state transition, and repository write.", "completion_criteria": "Code compiles, tests execute, one failure case is recorded, and no Spring dependency is added.", "required": True}
        if not row: db.add(ProjectMilestone(project_id=project.id, position=position, **data))
    if not db.scalar(select(ProjectRequirement).where(ProjectRequirement.project_id == project.id, ProjectRequirement.position == 1)):
        db.add(ProjectRequirement(project_id=project.id, position=1, title="Deliver a tested enrollment engine", description="Implement all source files and refactoring exercises from the brief.", acceptance_criteria="mvn test passes; Main prints ACTIVE / 1; duplicate enrollment is rejected; design note explains composition, SOLID, patterns, and boundaries.", required=True))
    if not db.scalar(select(ProjectRubricCriterion).where(ProjectRubricCriterion.project_id == project.id, ProjectRubricCriterion.position == 1)):
        for position, (name, description, weight) in enumerate([("Domain invariants", "Value objects and Enrollment reject invalid transitions.", 25), ("OOP design", "Encapsulation, composition, contracts, and SOLID are justified.", 25), ("Application architecture", "Ports, injection, and infrastructure separation are clear.", 20), ("Tests", "Happy path, invalid input, duplicate enrollment, and state behavior are executed.", 20), ("Documentation", "Commands, output, tradeoffs, and refactoring notes are reproducible.", 10)], 1): db.add(ProjectRubricCriterion(project_id=project.id, position=position, name=name, description=description, weight=weight))
    return project


def import_module_two_reviewable_content(db, course):
    """Author Module 02 without mutating the existing published lesson."""
    module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == 2))
    if not module:
        seed_advanced_java_course(db, course)
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == 2))
    if not module.description.strip():
        module.description = "Master professional object-oriented design, SOLID principles, composition, inheritance, polymorphism, design patterns, domain modeling, refactoring, and maintainable Java architecture."
    if not module.learning_objectives.strip():
        module.learning_objectives = "Design encapsulated classes|Protect domain invariants|Apply immutability and polymorphism|Use composition and SOLID|Implement patterns|Build a testable enrollment domain"
    lessons = {lesson.order_index: lesson for lesson in db.scalars(select(Lesson).where(Lesson.module_id == module.id).order_by(Lesson.order_index))}
    created = {"lessons": 0, "drafts": 0, "examples": 0, "exercises": 0, "quizzes": 0, "questions": 0, "references": 0, "project": 0, "module_quiz": 0}
    for index, spec in enumerate(MODULE_TWO, 1):
        lesson = lessons.get(index)
        slug = f"02-{_slug(spec['title'])}"
        previous = "Module 01 enterprise boundaries, Java classes, interfaces, exceptions, collections, HTTP, and Git." if index == 1 else f"Complete Module 02 Lesson {index - 1} and understand {MODULE_TWO[index - 2]['topic']}."
        next_title = MODULE_TWO[index]["title"] if index < len(MODULE_TWO) else "Module 03: Generics, Collections & Streams"
        en, mm = _module_two_content(spec, index, previous, next_title)
        if not lesson:
            lesson = Lesson(module_id=module.id, title=spec["title"], slug=slug, description=spec["focus"], content_en="", content_mm="", order_index=index, duration_minutes=100, status="draft", published=False); db.add(lesson); db.flush(); lessons[index] = lesson; created["lessons"] += 1
        draft = db.scalar(select(LessonContentDraft).where(LessonContentDraft.lesson_id == lesson.id))
        if not draft:
            db.add(LessonContentDraft(lesson_id=lesson.id, base_content_version=lesson.content_version, draft_version=1, title=lesson.title, slug=lesson.slug, description=spec["focus"], content_en=en, content_mm=mm, duration_minutes=100, status="draft", change_summary="Advanced Java Module 02 authored review draft")); created["drafts"] += 1
        if not db.scalar(select(CodeExample.id).where(CodeExample.lesson_id == lesson.id)):
            for position, (title, code, output) in enumerate(_module_two_examples(index, spec), 1):
                db.add(CodeExample(lesson_id=lesson.id, title=title, language="java", filename=f"Example{position:02d}.java", code=code, description=f"Runnable {spec['topic']} example.", position=position)); created["examples"] += 1
        if not db.scalar(select(CodingExercise.id).where(CodingExercise.lesson_id == lesson.id, CodingExercise.status != "archived")):
            db.add(CodingExercise(lesson_id=lesson.id, title=f"{spec['title']} lab", slug=f"advanced-java-m02-{index}-{_slug(spec['title'])}", description_en=f"Implement {spec['topic']} in the enrollment engine, add a failure case, and record command plus output.", description_mm=f"{spec['mm']} ကို enrollment engine တွင် implement လုပ်ပြီး failure case နှင့် command/output ကို မှတ်တမ်းတင်ပါ။", difficulty="advanced", language="java", starter_code=_module_two_examples(index, spec)[0][1], status="draft")); created["exercises"] += 1
        quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
        if not quiz:
            quiz = LessonQuiz(lesson_id=lesson.id, title=f"{spec['title']} assessment", explanation="Review the code, tradeoffs, and failure cases before retrying missed questions.", status="draft"); db.add(quiz); db.flush(); created["quizzes"] += 1
            for position, (prompt, options, answer, explanation) in enumerate(_module_two_questions(spec), 1):
                db.add(QuizQuestion(quiz_id=quiz.id, position=position, prompt=prompt, question_type="multiple_choice", options_json=json.dumps(options), correct_answer=answer, explanation=explanation)); created["questions"] += 1
        ref_slug = f"advanced-java-m02-{index}-{_slug(spec['title'])}-syntax"
        ref = db.scalar(select(SyntaxReference).where(SyntaxReference.course_id == course.id, SyntaxReference.slug == ref_slug))
        if not ref:
            ref = SyntaxReference(course_id=course.id, title=f"{spec['title']} Java syntax", slug=ref_slug, category="OOP and Design", description=spec["topic"], basic_syntax="Use private state, explicit contracts, interfaces, records, and validated constructors.", when_to_use="Use this reference when implementing the linked lesson lab.", important_notes="Keep Java language features compatible with the project toolchain.", reference_type="language_syntax", difficulty="advanced", purpose=spec["topic"], syntax_format="See the complete source files in the lesson.", parameters="See each example signature.", return_value="See each expected output.", version_compatibility="Java 17+ syntax; course target Java 25 LTS.", input_output="Compile each ExampleNN.java and compare its output.", common_mistakes="Do not expose mutable state or violate interface contracts.", best_practices="Prefer clear boundaries, tests, and the simplest fitting abstraction.", practice_exercises=f"Complete the {spec['title']} lab.", further_reading="https://dev.java/learn/", minimum_examples=5, review_notes="Advanced Java Module 02 review draft", status="draft", display_order=index); db.add(ref); db.flush(); created["references"] += 1
            for position, (title, code, output) in enumerate(_module_two_examples(index, spec), 1): db.add(SyntaxReferenceExample(reference_id=ref.id, example_number=position, title=title, code=code, language="java", difficulty="advanced", description=spec["topic"], expected_output=output, explanation="Compile and run the matching source file.", verification_steps="Use the selected JDK and compare observed output."))
        if not db.scalar(select(SyntaxReferenceTranslation.id).where(SyntaxReferenceTranslation.reference_id == ref.id, SyntaxReferenceTranslation.locale == "my")):
            db.add(SyntaxReferenceTranslation(reference_id=ref.id, locale="my", title=f"{spec['title']} Java syntax", description=f"{spec['mm']}", purpose="Linked Module 02 lab တွင် အသုံးပြုရန်။", syntax_format="သက်ဆိုင်ရာ complete source file ကို ကြည့်ပါ။", parameters="Example signature များကို ကြည့်ပါ။", return_value="Expected output ကို စစ်ပါ။", version_compatibility="Java 17+ နှင့် course target Java 25 LTS ကို စစ်ဆေးပါ။", input_output="javac ဖြင့် compile/run လုပ်ပြီး output ကို မှတ်တမ်းတင်ပါ။", common_mistakes="Contract နှင့် invariant ကို မချိုးဖောက်ပါနှင့်။", best_practices="Simple abstraction၊ test နှင့် explicit boundary သုံးပါ။", practice_exercises=f"{spec['title']} lab ကို ပြီးအောင်လုပ်ပါ။", further_reading="https://dev.java/learn/", status="draft"))
        for example in db.scalars(select(SyntaxReferenceExample).where(SyntaxReferenceExample.reference_id == ref.id)).all():
            if not db.scalar(select(SyntaxExampleTranslation.id).where(SyntaxExampleTranslation.example_id == example.id, SyntaxExampleTranslation.locale == "my")):
                db.add(SyntaxExampleTranslation(example_id=example.id, locale="my", title=example.title, description=f"{spec['mm']}", setup="သတ်မှတ်ထားသော JDK ဖြင့် compile လုပ်ပါ။", sample_input="မလိုအပ်ပါ။", expected_output=example.expected_output, explanation="Source ကို run ပြီး expected output နှင့် နှိုင်းယှဉ်ပါ။", common_mistakes="Mutable state နှင့် contract violation ကို ရှောင်ပါ။", verification_steps="Example file ကို compile/run လုပ်ပြီး output ကို စစ်ပါ။", status="draft"))
        if not db.scalar(select(LessonSyntaxReference.lesson_id).where(LessonSyntaxReference.lesson_id == lesson.id, LessonSyntaxReference.reference_id == ref.id)): db.add(LessonSyntaxReference(lesson_id=lesson.id, reference_id=ref.id, position=1))
    payload = []
    for spec in MODULE_TWO:
        for prompt, options, answer, explanation in _module_two_questions(spec)[:2]: payload.append({"lesson_title": spec["title"], "prompt": prompt, "options": options, "correct_answer": answer, "explanation": explanation})
    draft = db.scalar(select(ModuleQuizDraft).where(ModuleQuizDraft.module_id == module.id))
    if not draft: db.add(ModuleQuizDraft(module_id=module.id, title_en="Module 02 OOP and Design Principles Assessment", title_mm="Module 02 OOP နှင့် Design Principles စစ်ဆေးမှု", questions_json=json.dumps(payload, ensure_ascii=False), pass_percent=70, status="draft")); created["module_quiz"] = 1
    elif draft.status == "draft" and len(json.loads(draft.questions_json or "[]")) < 20: draft.questions_json = json.dumps(payload, ensure_ascii=False); draft.draft_version += 1
    if not db.scalar(select(ProjectCourseLink).join(ProjectTemplate, ProjectTemplate.id == ProjectCourseLink.project_id).where(ProjectCourseLink.course_id == course.id, ProjectCourseLink.module_id == module.id)): _ensure_module_two_project(db, course, module); created["project"] = 1
    db.flush()
    return created
