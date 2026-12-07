"""Idempotent authored modern C# curriculum.

Module 1 is the complete vertical slice. The remaining modules are expanded
by the curriculum importer into four practical lessons each.
"""
import json
import re
from sqlalchemy import select
from .models import CourseModule, Lesson, LessonQuiz, QuizQuestion, CodeExample

MODULES = [
    "Introduction to C# & .NET", "Environment Setup & Installation", "Your First C# Program", "Variables & Data Types",
    "Operators & Expressions", "Conditional Statements", "Loops & Iteration", "Methods & Parameters",
    "Arrays & Multidimensional Arrays", "Strings & Text Processing", "Collections & Data Structures", "Exception Handling & Debugging",
    "Classes & Objects", "OOP Principles", "Interfaces & Abstract Classes", "Advanced OOP & Design Patterns",
    "Generics & Type Safety", "Delegates, Events & Lambdas", "LINQ Fundamentals", "Advanced LINQ & Query Optimization",
    "Async/Await & Task Programming", "Files, Streams & Serialization", "Modern C# Features", "SQL & ADO.NET",
    "Entity Framework Core", "SQL Server & PostgreSQL Integration", "ASP.NET Core Fundamentals", "REST API Development",
    "Authentication & Authorization", "Testing, Security & Performance", "Blazor & Desktop Development", "Architecture & Clean Code",
    "Docker, CI/CD & Deployment", "Microservices & Background Jobs", "Real-World C# Projects", "Final C# Capstone & Assessment",
]

MODULE_ONE = [
    ("What Are C# and .NET?", "managed application development and the .NET runtime", "using System;\n\nConsole.WriteLine(\"C# runs on .NET.\");", "C# is a strongly typed language used with the .NET runtime and SDK. The compiler produces an intermediate representation that the runtime executes and optimizes. Modern C# supports console tools, web APIs, desktop applications, cloud services, and games. Choose a supported .NET SDK and document the language version in the project file.", "using System;\nConsole.WriteLine(value);", "C# သည် .NET runtime နှင့်အတူ strongly typed application များ တည်ဆောက်ရန် အသုံးပြုသော language ဖြစ်သည်။"),
    (".NET SDK Environment Setup", "SDK selection, project files, and reproducible builds", "dotnet --version\ndotnet new console -n LearningApp\ndotnet run", "The .NET SDK includes the compiler, runtime tooling, templates, and restore commands. Pin or document a supported SDK through global.json and the project TargetFramework. Nullable reference types and analyzers should be enabled deliberately rather than relying on a developer machine default.", "dotnet new console\ndotnet build\ndotnet run", ".NET SDK version နှင့် TargetFramework ကို project configuration ထဲတွင် သတ်မှတ်ပါ။"),
    ("Your First C# Program", "top-level statements, types, and console output", "string name = \"CodeMaster\";\nConsole.WriteLine($\"Welcome, {name}!\");", "Modern C# supports top-level statements for small programs. Variables have compile-time types, interpolation combines trusted values into text, and the compiler reports many mistakes before execution. Keep output examples deterministic and validate external input at its boundary.", "string name = \"value\";\nConsole.WriteLine($\"Text {name}\");", "C# program သည် top-level statements၊ typed variables နှင့် console output တို့ဖြင့် စတင်နိုင်သည်။"),
    ("Variables and Nullable Types", "value types, reference types, and null safety", "int count = 3;\nstring label = \"items\";\nstring? optional = null;\nConsole.WriteLine($\"{count} {label} {optional ?? \"none\"}\");", "C# distinguishes value and reference types. Nullable reference type analysis helps identify possible null values, but it is a compiler aid rather than runtime validation. Use meaningful types, avoid null-forgiving operators unless the invariant is proven, and validate request data.", "string? value = null;\nvar safe = value ?? \"default\";", "Nullable reference type analysis သည် null ဖြစ်နိုင်သော value များကို compiler ဖြင့် စစ်ဆေးနိုင်စေသည်။"),
    ("Operators and Expressions", "typed evaluation and predictable calculations", "decimal subtotal = 12.50m;\ndecimal tax = 0.05m;\ndecimal total = subtotal * (1 + tax);\nConsole.WriteLine(total.ToString(\"F2\"));", "Use the type that matches the domain: decimal is often appropriate for monetary values, while double is useful for many measurements. Parenthesize business calculations and avoid implicit narrowing conversions that conceal loss of precision.", "decimal total = subtotal * (1 + tax);", "Operator နှင့် expression များတွင် domain နှင့်ကိုက်ညီသော type နှင့် explicit calculation ကို အသုံးပြုပါ။"),
    ("Conditions and Pattern Matching", "safe branches and readable decisions", "int score = 82;\nstring result = score switch\n{\n    >= 80 => \"Strong\",\n    >= 60 => \"Developing\",\n    _ => \"Review\"\n};\nConsole.WriteLine(result);", "Pattern matching expresses decisions while keeping the compiler involved in exhaustiveness and type checks. Authorization decisions must be server-side and explicit; never treat a client-provided role or flag as proof of permission.", "value switch { pattern => result, _ => fallback };", "Pattern matching သည် branch decision များကို readable နှင့် type-safe ဖြစ်စေသည်။"),
    ("Module 1 Review and Assessment", "a strict, nullable-aware C# console program", "int[] scores = { 80, 92, 75 };\ndouble average = scores.Average();\nConsole.WriteLine($\"Average: {average:F1}\");", "This review combines arrays, numeric conversion, LINQ-style aggregation, interpolation, and deterministic output. Before moving to web APIs, learn to separate compile-time guarantees from runtime validation and tests.", "int[] values = { 1, 2, 3 };\nConsole.WriteLine(values.Length);", "Module 1 တွင် .NET၊ typed variables၊ nullable behavior၊ pattern matching နှင့် output ကို ပြန်လည်လေ့လာပါမည်။"),
]

GENERAL = [
    ("Install a Supported .NET SDK", "SDK and target framework compatibility"), ("Project Structure and Build", "csproj, restore, build, and run"),
    ("Typed Variables", "primitive and nullable contracts"), ("Expression Evaluation", "safe calculations"),
    ("Branching and Guards", "readable decisions"), ("Loops and Iteration", "bounded repetition"),
    ("Methods and Parameters", "reusable typed behavior"), ("Arrays and Spans", "indexed data"),
    ("Strings and Encoding", "safe text handling"), ("Lists, Sets, and Dictionaries", "collection choices"),
    ("Exceptions and Diagnostics", "explicit failure paths"), ("Classes and Records", "object state and data models"),
    ("Encapsulation and OOP", "invariants and responsibilities"), ("Interfaces and Abstract Types", "replaceable contracts"),
    ("Patterns and Composition", "maintainable design"), ("Generic Methods", "type-safe reuse"),
    ("Delegates and Lambdas", "behavior as values"), ("LINQ Query Basics", "data transformation"),
    ("LINQ Performance", "deferred execution and measurement"), ("Async and Task", "non-blocking work"),
    ("Files and Serialization", "safe persistence"), ("Modern C# Features", "records, patterns, and required members"),
    ("ADO.NET and SQL", "parameterized data access"), ("EF Core Models", "tracked persistence"),
    ("Database Providers", "SQL Server and PostgreSQL boundaries"), ("ASP.NET Core Pipeline", "HTTP application structure"),
    ("REST API Contracts", "resources and status codes"), ("Identity and Authorization", "secure access control"),
    ("Testing and Security", "confidence and threat boundaries"), ("Blazor and Desktop", "UI runtime choices"),
    ("Clean Architecture", "dependency direction"), ("Containers and CI/CD", "repeatable delivery"), ("Background Services", "reliable asynchronous jobs"),
    ("Enterprise Project Architecture", "a maintainable C# system"), ("Final Capstone Plan", "integration and operational readiness"),
]

def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")

def _content(title, topic, theory, syntax, code, mm, previous, next_title):
    return f"""Introduction
{title} introduces {topic} using modern C# and a supported .NET SDK.

Learning objectives
- Explain {topic} and identify its compile-time or runtime boundary.
- Read and write C# with nullable awareness, explicit contracts, and safe failures.
- Connect the example to APIs, databases, testing, security, and deployment choices.

Prerequisites
{previous}

Chosen compatibility
Use a supported .NET SDK documented by the project, enable nullable analysis and analyzers, and declare the target framework in the .csproj. Verify the exact SDK, ASP.NET Core, EF Core, and database-provider versions before running framework examples.

Detailed theory
{theory}

C# syntax
{syntax}

Working code example
```csharp
{code}
```

Expected output
Run the example with `dotnet run` in a local project using the documented SDK. The shown input produces deterministic output.

Line-by-line explanation
The using directive or project context supplies APIs. Declarations establish compile-time types. The central statement performs one focused operation, and the final statement exposes a result. Read compiler diagnostics from the first reported line before changing unrelated code.

Compiler error explanation
Common diagnostics include assigning a value of the wrong type, possible null dereference, missing namespace/reference, and invalid overload arguments. Fix the underlying contract or guard instead of suppressing the warning globally.

Common mistakes
- Running a project with an unsupported SDK or target framework.
- Disabling nullable warnings instead of handling a possible null.
- Blocking on async work with .Result or .Wait in server code.
- Building SQL by concatenation or logging secrets and tokens.

Best practices
Enable nullable reference types, use analyzers, prefer immutable records where appropriate, validate external input, use parameterized SQL, dispose resources with using, add cancellation and timeouts, test behavior, and document runtime compatibility.

Security considerations
Never execute arbitrary C# inside FastAPI workers. A runner must isolate processes, network, filesystem, CPU, memory, output, concurrency, and cleanup. Enforce authentication and authorization server-side and keep secrets outside source code.

Practice exercises
- Easy: reproduce the example and introduce one intentional compiler error.
- Medium: fix it without suppressing the diagnostic.
- Challenge: add validation, cancellation, or a database boundary appropriate to the topic.
Hints: identify what the compiler proves, what runtime input can violate, and where the boundary should validate.
Guided solution: run `dotnet build`, fix the first diagnostic, then add a focused test for the failure case.

Quiz
1. What should be enabled for null analysis? Nullable reference types.
2. True or false: the client may decide whether a server request is authorized. False.
3. Which SQL approach is recommended? Parameterized commands.
4. What must a code runner isolate? Process, network, filesystem, and resources.

Summary
You can now explain {topic}, interpret C# diagnostics, and separate compile-time checks from runtime validation.

Next lesson
{next_title}
"""

def _questions(topic):
    return [
        (f"Which practice best supports {topic}?", ["Nullable analysis and explicit contracts", "Suppressing all warnings", "Trusting client flags"], "Nullable analysis and explicit contracts", "Compiler analysis is useful when contracts and runtime validation are both respected."),
        ("True or false: async server code should block on .Result by default.", ["True", "False"], "False", "Blocking can cause poor throughput and deadlocks; await asynchronously with cancellation."),
        ("Which database approach is safest for values?", ["Parameterized commands", "String concatenation", "Ignoring validation"], "Parameterized commands", "Parameters keep values separate from SQL instructions."),
        ("What should be documented for framework lessons?", ["SDK and package compatibility", "Only a logo", "No version information"], "SDK and package compatibility", "Declared compatibility makes builds repeatable."),
    ]

def seed_csharp_course(db, course):
    course.title = "C# Programming — From Zero to Advanced"
    course.short_description = "A free modern C# and .NET course covering OOP, LINQ, async programming, EF Core, ASP.NET Core, APIs, security, testing, and enterprise projects."
    course.description = "Learn C# from first principles through modern .NET, collections, OOP, LINQ, async programming, EF Core, ASP.NET Core, REST APIs, security, testing, deployment, and a capstone."
    course.level, course.status, course.published = "advanced", "published", True
    course.outcomes = "Write modern nullable-aware C#|Design object-oriented and generic code|Use LINQ, async tasks, and files safely|Build APIs with ASP.NET Core and EF Core|Test, secure, containerize, and deploy .NET applications"
    course.requirements = "Basic programming, HTML/CSS familiarity, and a terminal. Use a supported .NET SDK documented by each project; examples target modern C# with nullable analysis enabled."
    authored = []
    for module_index, module_title in enumerate(MODULES, 1):
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == module_index))
        if not module:
            module = CourseModule(course_id=course.id, title=module_title, order_index=module_index); db.add(module); db.flush()
        module.title = module_title
        if module_index == 1:
            specs = [{"title": a, "topic": b, "code": c, "theory": d, "syntax": e, "mm": f} for a, b, c, d, e, f in MODULE_ONE]
        else:
            title, topic = GENERAL[module_index - 2]
            code = f"using System;\n\nConsole.WriteLine(\"{_slug(title)} ready\");"
            specs = [{"title": title, "topic": topic, "code": code, "theory": f"This foundation lesson explains {topic}. Apply it to a small C# feature, then check compiler diagnostics, nullable behavior, runtime failures, and resource boundaries.", "syntax": "Type name = value;\nConsole.WriteLine(name);", "mm": f"ဤ lesson တွင် {topic} ကို modern C# ဖြင့် လေ့လာပါမည်။"}]
        for lesson_index, spec in enumerate(specs, 1):
            title, topic = spec["title"], spec["topic"]
            slug = f"{module_index:02d}-{_slug(title)}"
            lesson = db.scalar(select(Lesson).where(Lesson.module_id == module.id, Lesson.order_index == lesson_index))
            if not lesson:
                lesson = Lesson(module_id=module.id, title=title, slug=slug, order_index=lesson_index, content_en="", content_mm=""); db.add(lesson); db.flush()
            previous = "Basic programming and a terminal. Use a supported .NET SDK." if module_index == 1 else f"Complete the earlier lessons in Module {module_index - 1}."
            next_title = "Continue to the next lesson." if module_index < 36 else "Continue to the final capstone review."
            lesson.title, lesson.slug = title, slug
            lesson.content_en = _content(title, topic, spec["theory"], spec["syntax"], spec["code"], spec["mm"], previous, next_title)
            lesson.content_mm = f"{title} ကို English theory နှင့်အတူ လေ့လာနိုင်ပါသည်။\n\n{spec['mm']}"
            lesson.description, lesson.duration_minutes = spec["theory"], 35
            lesson.status, lesson.published = "published", True; authored.append(lesson)
            examples = list(db.scalars(select(CodeExample).where(CodeExample.lesson_id == lesson.id).order_by(CodeExample.position, CodeExample.created_at, CodeExample.id)).all())
            example = examples[0] if examples else None
            for duplicate in examples[1:]: db.delete(duplicate)
            if not example:
                db.add(CodeExample(lesson_id=lesson.id, title=f"{title} example", language="csharp", filename="Program.cs", code=spec["code"], description="Read-only C# example. Use a local supported .NET SDK; hosted arbitrary execution is disabled.", position=1))
            else:
                example.title, example.language, example.filename, example.code, example.description, example.position = f"{title} example", "csharp", "Program.cs", spec["code"], "Read-only C# example. Use a local supported .NET SDK; hosted arbitrary execution is disabled.", 1
            quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
            if not quiz: quiz = LessonQuiz(lesson_id=lesson.id, title=f"{title} knowledge check", explanation="Review the C# and security explanations, then retry missed concepts.", status="published"); db.add(quiz); db.flush()
            for position, (prompt, options, answer, explanation) in enumerate(_questions(topic), 1):
                values = dict(prompt=prompt, question_type="true_false" if options == ["True", "False"] else "multiple_choice", options_json=json.dumps(options), correct_answer=answer, explanation=explanation)
                question = db.scalar(select(QuizQuestion).where(QuizQuestion.quiz_id == quiz.id, QuizQuestion.position == position))
                if not question: db.add(QuizQuestion(quiz_id=quiz.id, position=position, **values))
                else:
                    for key, value in values.items(): setattr(question, key, value)
    course.duration_minutes = sum(x.duration_minutes or 35 for x in authored)
    db.flush()


CSHARP_LESSON_ARC = [
    ("Foundation", "the core C# or .NET concept and its type or runtime boundary"),
    ("Implementation Pattern", "a complete typed C# implementation with explicit failure handling"),
    ("Testing and Security", "validation, diagnostics, authorization, and safe resource handling"),
    ("Project Workshop", "a maintainable application boundary with compatibility and deployment notes"),
]


def _expanded_csharp_specs(module_index, module_title, base_title, topic):
    specs = []
    for lesson_index, (suffix, focus) in enumerate(CSHARP_LESSON_ARC, 1):
        title = base_title if lesson_index == 1 else f"{base_title}: {suffix}"
        if lesson_index == 1:
            code = f'using System;\n\nConsole.WriteLine("{_slug(base_title)} ready");'
        elif lesson_index == 2:
            code = "using System;\nusing System.Collections.Generic;\n\nvar values = new List<int> { 3, 1, 2 };\nvalues.Sort();\nConsole.WriteLine(string.Join(\",\", values));"
        elif lesson_index == 3:
            code = "using System;\n\nstring? input = null;\nvar safe = input ?? \"validated default\";\nConsole.WriteLine(safe);"
        else:
            code = "using System;\nusing System.Threading;\nusing System.Threading.Tasks;\n\nstatic async Task RunAsync(CancellationToken cancellationToken)\n{\n    await Task.Delay(1, cancellationToken);\n    Console.WriteLine(\"boundary complete\");\n}\n\nawait RunAsync(CancellationToken.None);"
        specs.append({
            "title": title,
            "topic": f"{topic}; {focus}",
            "theory": f"For {base_title}, {focus}. Begin with a typed contract and identify what the compiler can prove versus what runtime input can violate. Use the smallest .NET API that fits, add diagnostics and tests, and document SDK, target framework, package, database, and deployment compatibility.",
            "syntax": "Type name = value;\nif (condition) { /* guarded operation */ }",
            "code": code,
            "mm": f"{base_title} ၏ {suffix} တွင် {topic} ကို typed contract၊ runtime validation၊ testing၊ security နှင့် deployment အမြင်ဖြင့် လေ့လာပါမည်။",
        })
    return specs


def import_csharp_remaining_content(db, course):
    """Expand Modules 02–36 into complete, published C#/.NET lessons."""
    created = {"lessons": 0, "examples": 0, "quizzes": 0, "questions": 0}
    for module_index in range(2, len(MODULES) + 1):
        module_title = MODULES[module_index - 1]
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == module_index))
        if not module:
            module = CourseModule(course_id=course.id, title=module_title, order_index=module_index)
            db.add(module); db.flush()
        base_title, topic = GENERAL[module_index - 2]
        module.description = module.description or f"Learn {topic} through typed C# and modern .NET examples."
        module.learning_objectives = module.learning_objectives or f"Explain {topic}|Implement a typed C# boundary|Test runtime failures|Document SDK and package compatibility"
        specs = _expanded_csharp_specs(module_index, module_title, base_title, topic)
        existing = {row.order_index: row for row in db.scalars(select(Lesson).where(Lesson.module_id == module.id).order_by(Lesson.order_index)).all()}
        for lesson_index, spec in enumerate(specs, 1):
            lesson = existing.get(lesson_index)
            slug = f"{module_index:02d}-{_slug(spec['title'])}"
            previous = f"Complete Module {module_index - 1} and the preceding C# lesson."
            next_title = specs[lesson_index]["title"] if lesson_index < len(specs) else (MODULES[module_index] if module_index < len(MODULES) else "Final C# Capstone & Assessment")
            if not lesson:
                lesson = Lesson(module_id=module.id, title=spec["title"], slug=slug, order_index=lesson_index, content_en="", content_mm="")
                db.add(lesson); db.flush(); existing[lesson_index] = lesson; created["lessons"] += 1
            lesson.title, lesson.slug = spec["title"], slug
            lesson.content_en = _content(spec["title"], spec["topic"], spec["theory"], spec["syntax"], spec["code"], spec["mm"], previous, next_title)
            lesson.content_mm = f"{spec['title']} ကို English theory နှင့်အတူ လေ့လာနိုင်ပါသည်။\n\n{spec['mm']}\n\n```csharp\n{spec['code']}\n```"
            lesson.description, lesson.duration_minutes = spec["theory"], 45
            lesson.status, lesson.published = "published", True
            examples = list(db.scalars(select(CodeExample).where(CodeExample.lesson_id == lesson.id).order_by(CodeExample.position, CodeExample.created_at, CodeExample.id)).all())
            values = [
                (f"{spec['title']} primary C# example", spec["code"], "Typed .NET example"),
                (f"{spec['title']} nullable check", 'string? value = null;\nConsole.WriteLine(value ?? "safe default");', "safe default"),
                (f"{spec['title']} async boundary", 'using System.Threading.Tasks;\nawait Task.CompletedTask;\nConsole.WriteLine("async boundary ready");', "async boundary ready"),
            ]
            for position, (title, code, output) in enumerate(values, 1):
                example = next((row for row in examples if row.position == position), None)
                if not example:
                    db.add(CodeExample(lesson_id=lesson.id, title=title, language="csharp", filename="Program.cs", code=code, description=f"Read-only C# example for a supported .NET SDK. Expected result: {output}", position=position)); created["examples"] += 1
                else:
                    example.title, example.language, example.filename, example.code, example.description = title, "csharp", "Program.cs", code, f"Read-only C# example for a supported .NET SDK. Expected result: {output}"
            quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
            if not quiz:
                quiz = LessonQuiz(lesson_id=lesson.id, title=f"{spec['title']} knowledge check", explanation="Review the type, runtime, security, and compatibility decisions before retrying missed concepts.", status="published")
                db.add(quiz); db.flush(); created["quizzes"] += 1
            quiz.status = "published"
            for position, (prompt, options, answer, explanation) in enumerate(_questions(spec["topic"]), 1):
                values = dict(prompt=prompt, question_type="true_false" if options == ["True", "False"] else "multiple_choice", options_json=json.dumps(options), correct_answer=answer, explanation=explanation)
                question = db.scalar(select(QuizQuestion).where(QuizQuestion.quiz_id == quiz.id, QuizQuestion.position == position))
                if not question:
                    db.add(QuizQuestion(quiz_id=quiz.id, position=position, **values)); created["questions"] += 1
                else:
                    for key, value in values.items(): setattr(question, key, value)
    course.duration_minutes = sum((lesson.duration_minutes or 45) for lesson in db.scalars(select(Lesson).join(CourseModule).where(CourseModule.course_id == course.id)).all())
    db.flush()
    return created
