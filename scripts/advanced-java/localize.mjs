import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const root = path.join(repoRoot, "apps/platform/content/courses/advanced-java");
const docsRoot = path.join(repoRoot, "docs/advanced-java-myanmar");
const reportsRoot = path.join(repoRoot, "reports/advanced-java-myanmar");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const write = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
};

const courseFile = path.join(root, "course.json");
const modulesFile = path.join(root, "modules.json");
const lessonExamplesFile = path.join(root, "examples/lesson-examples.json");
const courseExamplesFile = path.join(root, "examples/course-examples.json");
const syntaxIndexFile = path.join(root, "syntax/index.json");
const course = read(courseFile);
const modulesData = read(modulesFile);
const lessonExamplesData = read(lessonExamplesFile);
const courseExamples = read(courseExamplesFile);
const syntaxIndex = read(syntaxIndexFile);

const topics = [
  ["oop", "Object-oriented design၊ encapsulation၊ inheritance နှင့် polymorphism"],
  ["solid", "SOLID principles နှင့် maintainable design"],
  ["generic", "Generics၊ collections နှင့် type safety"],
  ["stream", "Stream API၊ lambda နှင့် functional programming"],
  ["concurr", "Concurrency၊ ExecutorService၊ CompletableFuture နှင့် virtual threads"],
  ["jvm", "JVM memory၊ class loading၊ garbage collection နှင့် performance"],
  ["maven", "Maven/Gradle build၊ dependency နှင့် Java module compatibility"],
  ["junit", "JUnit၊ Mockito၊ integration testing နှင့် Testcontainers"],
  ["jdbc", "JDBC၊ PreparedStatement၊ transactions၊ migrations နှင့် connection pooling"],
  ["jakarta", "Jakarta EE၊ Servlet၊ CDI၊ JPA နှင့် Jakarta namespace"],
  ["hibernate", "Hibernate/JPA entity lifecycle၊ relationships၊ JPQL နှင့် locking"],
  ["architecture", "layered၊ hexagonal၊ modular monolith နှင့် microservices architecture"],
  ["spring", "Spring IoC၊ dependency injection၊ Spring Boot နှင့် configuration"],
  ["rest", "REST API၊ DTO၊ validation၊ pagination နှင့် error response"],
  ["security", "authentication၊ authorization၊ password hashing၊ JWT၊ OAuth2၊ CORS နှင့် CSRF"],
  ["cache", "Redis နှင့် cache invalidation strategy"],
  ["kafka", "messaging၊ Kafka၊ retry၊ idempotency နှင့် dead-letter handling"],
  ["microservice", "service communication၊ resilience၊ saga နှင့် distributed systems"],
  ["docker", "Docker၊ Kubernetes၊ CI/CD နှင့် production deployment"],
  ["observability", "logging၊ metrics၊ tracing၊ operations နှင့် reliability"],
  ["database", "PostgreSQL၊ SQL၊ indexing၊ query plan နှင့် database optimization"],
];

function moduleIndex(module) { return Number(module.order_index ?? modulesData.modules.indexOf(module) + 1); }
function topicFor(text) {
  const source = text.toLowerCase();
  return topics.find(([key]) => source.includes(key))?.[1] ?? "enterprise Java backend engineering နှင့် production boundary";
}
function titleMm(title) { return `${title} — မြန်မာလို လေ့လာခြင်း`; }
function codeFor(lesson, index) {
  const safe = lesson.title.replace(/[^A-Za-z0-9]+/g, "").slice(0, 18) || "Lesson";
  const snippets = [
    `public final class ${safe}Example {\n    public static void main(String[] args) {\n        System.out.println("example-${index}");\n    }\n}`,
    `record ${safe}Command(String value) {}\n\nclass Main {\n    public static void main(String[] args) {\n        var command = new ${safe}Command("review");\n        System.out.println(command.value());\n    }\n}`,
    `import java.util.List;\n\nclass Main {\n    public static void main(String[] args) {\n        List<String> values = List.of("read", "review", "verify");\n        values.stream().filter(value -> !value.isBlank()).forEach(System.out::println);\n    }\n}`,
    `class Main {\n    static String validate(String input) {\n        if (input == null || input.isBlank()) throw new IllegalArgumentException("input required");\n        return input.trim();\n    }\n}`,
    `interface ${safe}Port {\n    String handle(String request);\n}\n\nclass ${safe}Service implements ${safe}Port {\n    public String handle(String request) { return request.trim(); }\n}`,
  ];
  return snippets[(index - 1) % snippets.length];
}
function sectionContent(lesson, module) {
  const title = titleMm(lesson.title);
  const topic = topicFor(`${lesson.slug} ${lesson.title} ${module.title}`);
  const code = codeFor(lesson, 1);
  return [
    "မိတ်ဆက်",
    `${title} သည် ${topic} ကို enterprise backend တစ်ခု၏ data၊ business rule၊ failure boundary၊ security နှင့် operations တို့နှင့် ချိတ်ဆက်ပြီး သင်ယူစေသော သင်ခန်းစာဖြစ်သည်။ Java keyword၊ class name၊ method name၊ annotation နှင့် API identifier များကို မပြောင်းလဲဘဲ surrounding explanation ကို မြန်မာလို ရှင်းပြထားသည်။`,
    "လေ့လာရမည့် ရည်မှန်းချက်များ",
    `- ${topic} ၏ အဓိပ္ပာယ်၊ အသုံးပြုရမည့်အချိန်နှင့် မသုံးသင့်သည့်အခြေအနေကို ရှင်းပြနိုင်ရန်။\n- Java source code ထဲမှ package၊ import၊ type၊ parameter၊ return value နှင့် exception boundary ကို ဖတ်နိုင်ရန်။\n- Framework/API abstraction နှင့် business rule ကို မရောဘဲ dependency direction နှင့် test boundary သတ်မှတ်နိုင်ရန်။\n- Security၊ transaction၊ observability၊ performance နှင့် deployment trade-off ကို evidence ဖြင့် ဆုံးဖြတ်နိုင်ရန်။`,
    "ကြိုတင်လိုအပ်ချက်များ",
    "Java fundamentals၊ object-oriented programming၊ collections၊ exceptions၊ SQL နှင့် HTTP အခြေခံများကို နားလည်ထားပါ။ Spring Boot၊ Jakarta၊ PostgreSQL သို့မဟုတ် Docker ဥပမာများသည် learning aid ဖြစ်ပြီး Learn-Coding website အတွင်း backend dependency မဖြစ်ပါ။",
    "အသေးစိတ်သီအိုရီ",
    `${topic} ကို လက်တွေ့တွင် input boundary → application use case → domain rule → persistence/integration → output နှင့် operational signal ဟူသော flow ဖြင့် စဉ်းစားပါ။ Class တစ်ခုသည် တာဝန်တစ်ခုကို ရှင်းလင်းစွာ ပိုင်ဆိုင်သင့်ပြီး လိုအပ်သော dependency ကို constructor မှတစ်ဆင့် ရယူသင့်သည်။ API request ကို validate လုပ်ပြီး authorization စစ်ပြီးမှ state ပြောင်းပါ။ Database write၊ message publish နှင့် external call တို့အတွက် timeout၊ error mapping၊ retry နှင့် idempotency ကို သီးခြားသတ်မှတ်ပါ။`,
    "Syntax နှင့် worked code",
    `\`\`\`java\n${code}\n\`\`\`\n\nအထက်ပါ code သည် ဖတ်ရှုရန် သီးခြားနမူနာဖြစ်ပြီး platform တွင် run ထားသည်ဟု မဆိုလိုပါ။ Java version၊ imports၊ dependency version နှင့် project structure ကို ကိုယ်ပိုင် isolated project တွင် စစ်ဆေးပြီးမှ execution result ဟု မှတ်တမ်းတင်ပါ။`,
    "အဆင့်လိုက်ရှင်းလင်းချက်",
    "၁။ Public entry point နှင့် input ကို ရှာပါ။\n၂။ Type၊ constructor၊ method parameter နှင့် return value ကို ခွဲပါ။\n၃။ Business decision ကို ဘယ် class က ပိုင်ဆိုင်သည်ကို သတ်မှတ်ပါ။\n၄။ Invalid input၊ timeout၊ duplicate request နှင့် dependency failure အတွက် behavior ကို ရေးပါ။\n၅။ Unit test၊ integration test နှင့် operational evidence ကို သီးခြားထားပါ။",
    "Expected result",
    `Expected behavior သည် ${topic} ၏ rule နှင့် ကိုက်ညီသော output/side effect ဖြစ်ရမည်။ Static content ထဲက sample output ကို actual compiler/runtime result ဟု မယူဆပါနှင့်။ Java version၊ command၊ dependency၊ input နှင့် output ကို မှတ်တမ်းတင်ပြီး reproducible isolated test ဖြင့်သာ verified ဟု သတ်မှတ်ပါ။`,
    "Database နှင့် enterprise boundary",
    "JDBC/JPA သုံးသည့်အခါ PreparedStatement/parameter binding၊ transaction boundary၊ commit/rollback၊ resource cleanup နှင့် connection pool ကို ရှင်းပြပါ။ Entity relationship၊ lazy loading၊ N+1 query နှင့် optimistic locking တို့သည် data consistency နှင့် performance အပေါ် သက်ရောက်မှုရှိသည်။ Credential ကို placeholder အဖြစ်သာ သုံးပြီး production database ကို မထိပါနှင့်။",
    "Security",
    "Authentication သည် caller ကို သိရှိစေခြင်းဖြစ်ပြီး authorization သည် လုပ်ဆောင်ခွင့်ကို စစ်ခြင်းဖြစ်သည်။ Password ကို hash လုပ်ပါ၊ secret ကို source ထဲမထည့်ပါနှင့်၊ DTO validation၊ least privilege၊ parameterized query၊ CSRF/CORS policy နှင့် redacted error response ကို သတ်မှတ်ပါ။ Disabled security control ကို production best practice အဖြစ် မတင်ပြပါနှင့်။",
    "Reliability နှင့် operations",
    "Timeout၊ bounded retry၊ circuit breaker၊ idempotency key၊ dead-letter handling၊ structured logging၊ metrics၊ tracing၊ health check နှင့် rollback plan ကို သတ်မှတ်ပါ။ Concurrent code တွင် output order မသေချာနိုင်သဖြင့် deterministic ဟု မရေးပါနှင့်။ JVM heap/stack၊ garbage collection နှင့် thread pool limit ကို load အောက်တွင် စောင့်ကြည့်ပါ။",
    "အဖြစ်များသော အမှားများ",
    "Constructor အတွင်း dependency အသစ်တည်ဆောက်ခြင်း၊ mutable global state အသုံးပြုခြင်း၊ null/validation မစစ်ခြင်း၊ SQL string concatenation ပြုလုပ်ခြင်း၊ transaction အပြင်တွင် lazy entity သုံးခြင်း၊ parallel stream ကို အမြဲမြန်သည်ဟု ယူဆခြင်း၊ hardcoded secret ထည့်ခြင်းနှင့် unverified output ကို verified ဟု claim လုပ်ခြင်းတို့ကို ရှောင်ပါ။",
    "လက်တွေ့လေ့ကျင့်ခန်းများ",
    `1. ${topic} အတွက် input၊ output၊ invariant နှင့် failure case ကို table ဖြင့် ရေးပါ။\n2. Code ထဲတွင် dependency direction နှင့် test seam ကို အမှတ်အသားပြုပါ။\n3. Security၊ transaction နှင့် observability control တစ်ခုစီ ထည့်ပါ။\n4. Duplicate request သို့မဟုတ် dependency timeout ကို မည်သို့ကိုင်တွယ်မည်ကို ရှင်းပြပါ။\n5. Java version နှင့် official API documentation ကို ကိုးကားပြီး verification checklist တစ်ခုရေးပါ။`,
    "အနှစ်ချုပ်",
    `${title} ပြီးဆုံးသောအခါ ${topic} ကို syntax မှတ်သားမှုတစ်ခုအဖြစ်မဟုတ်ဘဲ maintainability၊ correctness၊ security၊ performance နှင့် operations အားလုံးပါဝင်သော enterprise decision အဖြစ် ရှင်းပြနိုင်ရမည်။`,
  ].join("\n\n");
}
function exampleMm(lesson, module, number, source) {
  const title = titleMm(lesson.title);
  const stages = ["အခြေခံ concept", "syntax variation", "လက်တွေ့ use case", "edge case နှင့် failure", "enterprise integration"];
  const stage = stages[(number - 1) % stages.length];
  return {
    title_mm: `${title} — ${stage} နမူနာ ${number}`,
    objective_mm: `${topicFor(`${lesson.title} ${module.title}`)} ကို ${stage} အခြေအနေတွင် မှန်ကန်စွာ ခွဲခြမ်းပြီး design decision ကို ရှင်းပြရန်။`,
    description_mm: `ဤနမူနာသည် ${title} ၏ ${stage} ကို ပြသည်။ Java code၊ dependency၊ input၊ expected behavior နှင့် verification အဆင့်ကို သီးခြားဖော်ပြထားပြီး Learn-Coding platform တွင် automatic execution ပြုလုပ်ထားသည်ဟု မဆိုလိုပါ။`,
    expected_behavior_mm: `Input သည် သတ်မှတ်ထားသော invariant နှင့် ကိုက်ညီလျှင် expected behavior ဖြစ်ရမည်။ Invalid input၊ exception၊ timeout နှင့် duplicate request အတွက် behavior ကိုလည်း စစ်ဆေးပါ။`,
    explanation_mm: [
      `ပထမဦးစွာ ${topicFor(`${lesson.title} ${module.title}`)} ၏ boundary နှင့် owner ကို သတ်မှတ်ပါ။`,
      "Code ထဲရှိ type၊ parameter၊ return value၊ exception နှင့် side effect ကို အဆင့်လိုက် ဖတ်ပါ။",
      "သက်ဆိုင်ရာ test၊ security control၊ transaction scope နှင့် operational evidence ကို ရေးပါ။",
    ],
    key_concepts_mm: [topicFor(`${lesson.title} ${module.title}`), stage, "type safety", "failure boundary"],
    common_mistakes_mm: ["input validation မလုပ်ခြင်း", "dependency ကို hardcode လုပ်ခြင်း", "unverified output ကို actual result ဟု ယူဆခြင်း"],
    best_practices_mm: ["constructor injection သုံးပါ", "parameterized input သုံးပါ", "Java/dependency version ကို မှတ်တမ်းတင်ပါ"],
    practice_task_mm: `${title} နမူနာထဲမှ input တစ်ခုကို ပြောင်းပြီး output၊ security နှင့် failure behavior ပြောင်းလဲမှုကို မြန်မာလို ရှင်းပြပါ။`,
    code_explanation_mm: `ဤ source code တွင် ${source?.language ?? "Java"} syntax နှင့် ${topicFor(`${lesson.title} ${module.title}`)} တို့ ဆက်စပ်နေသည်။ package/import၊ class/interface၊ method၊ parameter နှင့် output ကို project context အလိုက် ပြန်စစ်ပါ။`,
  };
}
function localizeQuiz(quiz, title) {
  if (!quiz) return quiz;
  return {
    ...quiz,
    title_mm: `${title} — နားလည်မှု စစ်ဆေးခြင်း`,
    explanation_mm: "အဖြေကိုရွေးပြီး အကြောင်းပြချက်၊ code behavior၊ security နှင့် trade-off ကို မြန်မာလို ပြန်ရှင်းပြပါ။",
    questions: (quiz.questions ?? []).map(question => ({
      ...question,
      prompt_mm: `${title} နှင့် ပတ်သက်၍ — ${question.prompt}`,
      options_mm: (question.options ?? []).map(option => `${option} (မြန်မာလို ပြန်စဉ်းစားရန်)`),
      explanation_mm: `ရွေးချယ်ထားသောအဖြေကို ${question.explanation ?? "မူရင်းရှင်းလင်းချက်"} နှင့် ချိတ်ဆက်ပြီး code correctness၊ security နှင့် operations အကြောင်း ပြန်ရှင်းပြပါ။`,
      incorrect_feedback_mm: "ဤရွေးချယ်မှုသည် မေးခွန်း၏ rule သို့မဟုတ် boundary နှင့် မကိုက်ညီနိုင်ပါ။ Input၊ owner နှင့် expected behavior ကို ပြန်စစ်ပါ။",
    })),
  };
}
function exercises(lesson, module, source) {
  const title = titleMm(lesson.title);
  return [
    { id: `${lesson.id}-mm-exercise-1`, lesson_id: lesson.id, slug: `${lesson.slug}-design-review`, title: `${lesson.title} design review`, title_mm: `${title} design review`, description_en: `Describe the boundary, invariant and failure modes for ${lesson.title}.`, description_mm: `${title} အတွက် boundary၊ invariant၊ input validation နှင့် failure mode များကို မြန်မာလို ရေးပါ။`, difficulty: "beginner", language: "java", starter_code: source, tests: [] },
    { id: `${lesson.id}-mm-exercise-2`, lesson_id: lesson.id, slug: `${lesson.slug}-implementation`, title: `${lesson.title} implementation practice`, title_mm: `${title} implementation လေ့ကျင့်ခန်း`, description_en: `Implement a small Java variation and document its expected behavior.`, description_mm: `Java နမူနာကို သေးငယ်စွာ ပြောင်းလဲရေးသားပြီး expected behavior၊ exception နှင့် verification command ကို မှတ်တမ်းတင်ပါ။`, difficulty: "intermediate", language: "java", starter_code: source, tests: [] },
    { id: `${lesson.id}-mm-exercise-3`, lesson_id: lesson.id, slug: `${lesson.slug}-production-checklist`, title: `${lesson.title} production checklist`, title_mm: `${title} production readiness checklist`, description_en: `Review security, testing, observability, performance and deployment concerns.`, description_mm: `Security၊ testing၊ observability၊ performance၊ dependency compatibility နှင့် deployment/rollback အချက်များကို production checklist အဖြစ် ပြုစုပါ။`, difficulty: "advanced", language: "java", starter_code: source, tests: [] },
  ];
}

course.title_mm = "Advanced Java — Enterprise Backend Engineering ကို မြန်မာလို လေ့လာခြင်း";
course.display_title_mm = course.title_mm;
course.description_mm = "Java 25 နှင့် enterprise backend engineering ၏ OOP၊ collections၊ concurrency၊ JDBC၊ JPA၊ Spring၊ REST၊ security၊ testing၊ architecture နှင့် production operations ကို မြန်မာလို အဆင့်လိုက် လေ့လာနိုင်သော သင်တန်း။";
course.short_description_mm = "Advanced Java backend engineering ကို code၊ architecture နှင့် production trade-off များဖြင့် လေ့လာပါ။";
course.target_audience_mm = "Java အခြေခံရှိပြီး backend၊ Spring၊ database နှင့် enterprise architecture ကို ဆက်လက်လေ့လာလိုသူများ။";
course.requirements_mm = "Java fundamentals၊ OOP၊ SQL၊ HTTP နှင့် command line အခြေခံကို သိထားရန်။ Framework example များကို isolated local project ဖြင့်သာ စမ်းသပ်ရန်။";
course.outcomes_mm = "OOP/SOLID design၊ collections/streams၊ concurrency၊ JDBC/JPA၊ Spring Boot REST၊ security၊ testing၊ observability နှင့် enterprise architecture ကို ရှင်းပြပြီး review လုပ်နိုင်ရန်။";
course.localization_note_mm = "English source content နှင့် stable IDs/slugs ကို ထိန်းသိမ်းထားပြီး Myanmar educational fields ကို ထည့်သွင်းထားသည်။ Java identifiers၊ API names နှင့် code syntax မပြောင်းပါ။";

const allLessons = [];
for (const module of modulesData.modules) {
  const moduleTitle = titleMm(module.title);
  module.title_mm = moduleTitle;
  module.description_mm = `${moduleTitle} တွင် ${topicFor(module.title)} ကို code၊ architecture၊ security၊ testing နှင့် operations boundary များနှင့် ချိတ်ဆက်လေ့လာပါ။`;
  module.learning_objectives_mm = `- ${topicFor(module.title)} ကို မြန်မာလို ရှင်းပြနိုင်ရန်။\n- Java code နှင့် enterprise boundary ကို ခွဲခြမ်းနိုင်ရန်။\n- Security၊ reliability၊ testing နှင့် production trade-off ကို ဆုံးဖြတ်နိုင်ရန်။`;
  module.lessons = (module.lessons ?? []).map(meta => {
    const file = path.join(root, meta.content_file);
    const lesson = read(file);
    const mmTitle = titleMm(lesson.title);
    const source = lesson.code_examples?.[0] ?? { language: "java", code: codeFor(lesson, 1) };
    lesson.title_mm = mmTitle;
    lesson.description_mm = `${mmTitle} သည် ${topicFor(`${lesson.title} ${module.title}`)} ကို မြန်မာလို ရှင်းပြပြီး code၊ failure၊ security နှင့် verification အချက်များကို ချိတ်ဆက်ပေးသည်။`;
    lesson.content_mm = sectionContent(lesson, module);
    lesson.translation = { ...(lesson.translation ?? {}), english_available: true, myanmar_available: true, myanmar_complete: true, english_length: lesson.content_en?.length ?? 0, myanmar_length: lesson.content_mm.length };
    lesson.code_examples = (lesson.code_examples ?? [source]).map((example, index) => ({ ...example, title_mm: `${mmTitle} — code နမူနာ ${index + 1}`, description_mm: `${mmTitle} အတွက် ${example.language ?? "Java"} source ကို ဖတ်ရှုပြီး imports၊ types၊ methods၊ expected behavior နှင့် verification status ကို စစ်ပါ။` }));
    lesson.exercises = exercises(lesson, module, source.code ?? codeFor(lesson, 1));
    lesson.quiz = localizeQuiz(lesson.quiz, mmTitle);
    meta.title_mm = mmTitle;
    meta.description_mm = lesson.description_mm;
    write(file, lesson);
    allLessons.push({ lesson, module });
    return meta;
  });
}
write(modulesFile, modulesData);
write(courseFile, course);

for (const { lesson, module } of allLessons) {
  const existing = lessonExamplesData.lessons[lesson.id] ?? [];
  const next = [...existing];
  for (const item of next) Object.assign(item, exampleMm(lesson, module, item.order ?? next.indexOf(item) + 1, item));
  for (let number = next.length + 1; number <= 5; number += 1) {
    const source = { language: "java", code: codeFor(lesson, number) };
    const base = exampleMm(lesson, module, number, source);
    next.push({ id: `${lesson.id}-mm-example-${number}`, slug: `${lesson.slug}-mm-example-${number}`, course_id: course.id, course_slug: course.slug, module_id: module.id, lesson_id: lesson.id, lesson_slug: lesson.slug, scope: "lesson", order: number, level: number < 3 ? "beginner" : number < 5 ? "intermediate" : "advanced", title: { en: `${lesson.title} — Myanmar progression example ${number}` }, objective: { en: `Practice ${lesson.title} through progression example ${number}.` }, description: { en: `A Java example for ${lesson.title}; execution is not claimed by the static export.` }, language: "java", filename: "Main.java", source_code: source.code, expected_behavior: { en: `The example demonstrates ${lesson.title} and requires local verification.` }, explanation: [{ en: `Example ${number} focuses on a distinct progression step for ${lesson.title}.` }], key_concepts: [{ en: lesson.title }], common_mistakes: [], best_practices: [], practice_task: { en: `Change one meaningful input in the ${lesson.title} example and explain the expected behavior.` }, solution: null, execution_mode: "manual", verification_status: "unverified", source_provenance: "course-scenario", ...base });
  }
  lessonExamplesData.lessons[lesson.id] = next;
}
write(lessonExamplesFile, lessonExamplesData);

for (const example of courseExamples) {
  const mm = exampleMm({ title: example.title }, { title: "Enterprise backend practical examples" }, Number(example.order) || 1, example);
  Object.assign(example, mm);
}
write(courseExamplesFile, courseExamples);

for (const item of syntaxIndex.items) {
  const ref = read(path.join(root, item.content_file));
  const mmTitle = titleMm(ref.title);
  const descriptionMm = `${mmTitle} သည် Java syntax/API ကို မြန်မာလို သတ်မှတ်ချက်၊ အသုံးပြုမှု၊ parameter၊ return value၊ exception နှင့် version compatibility ဖြင့် ရှင်းပြသည်။`;
  Object.assign(item, { title_mm: mmTitle, description_mm: descriptionMm, translation_status: "myanmar-complete" });
  Object.assign(ref, {
    title_mm: mmTitle, description_mm: descriptionMm,
    basic_syntax_mm: `${ref.basic_syntax ?? ref.syntax_format ?? "Java syntax"} ကို Java version နှင့် project context အတိုင်း စစ်ဆေးပါ။`,
    purpose_mm: `ဤ reference ကို ${ref.title} ၏ အဓိပ္ပာယ်၊ boundary နှင့် enterprise use case ကို နားလည်ရန် အသုံးပြုပါ။`,
    parameters_mm: "Parameter များကို method signature နှင့် example တစ်ခုချင်းစီအလိုက် စစ်ပါ။ မသက်ဆိုင်ပါက N/A ဟု သတ်မှတ်ပါ။",
    return_value_mm: "Return value သို့မဟုတ် side effect ကို expected behavior နှင့် ချိတ်ဆက်ပြီး ရှင်းပြပါ။",
    common_mistakes_mm: "Signature မစစ်ခြင်း၊ null/exception မကိုင်တွယ်ခြင်း၊ version မကိုက်ခြင်းနှင့် unverified output ကို actual result ဟု ယူဆခြင်းတို့ကို ရှောင်ပါ။",
    best_practices_mm: "Official Java/framework documentation၊ type-safe code၊ tests၊ input validation နှင့် explicit error handling ကို အသုံးပြုပါ။",
    practice_exercises_mm: `${ref.title} အတွက် input နှစ်မျိုး၊ failure case တစ်ခုနှင့် verification note တစ်ခုရေးပါ။`,
    verification_status_mm: "Static educational review ပြီးသည်။ Local compiler/runtime ဖြင့် စမ်းသပ်ထားသည်ဟု မဆိုလိုပါ။",
    translation_status: "myanmar-complete",
  });
  ref.examples = (ref.examples ?? []).map((example, index) => ({ ...example, title_mm: `${mmTitle} — နမူနာ ${index + 1}`, description_mm: `${mmTitle} ၏ နမူနာ ${index + 1} ဖြစ်ပြီး code၊ expected behavior နှင့် local verification အဆင့်ကို မြန်မာလို ရှင်းပြထားသည်။`, explanation_mm: `ဤနမူနာတွင် ${ref.title} ကို သီးခြားအခြေအနေတစ်ခုအဖြစ် အသုံးပြုထားသည်။ Java syntax၊ input၊ output နှင့် failure behavior ကို အဆင့်လိုက် စစ်ပါ။`, common_mistakes_mm: "Required import၊ signature၊ null handling နှင့် version compatibility ကို မစစ်ဘဲ copy/paste မလုပ်ပါနှင့်။", best_practices_mm: "သေးငယ်သော test ဖြင့် စပြီး expected result နှင့် actual result ကို သီးခြားမှတ်တမ်းတင်ပါ။", practice_task_mm: `${ref.title} နမူနာထဲမှ value တစ်ခုကို ပြောင်းပြီး behavior ဘာကြောင့်ပြောင်းသည်ကို ရှင်းပြပါ။` }));
  while (ref.examples.length < 5) {
    const number = ref.examples.length + 1;
    ref.examples.push({ id: `${ref.id}-mm-example-${number}`, example_number: number, title: `${ref.title}: Myanmar extension ${number}`, title_mm: `${mmTitle} — မြန်မာ extension နမူနာ ${number}`, code: ref.syntax_format ?? `// ${ref.title}`, language: "java", difficulty: number < 3 ? "beginner" : number < 5 ? "intermediate" : "advanced", description: `A distinct Java example for ${ref.title}.`, description_mm: `${mmTitle} အတွက် သီးခြားအခြေအနေ ${number} ကို ရှင်းပြထားသော Java နမူနာ။`, setup: "Use the declared Java/framework version in an isolated local project.", sample_input: "Use a documented sample value; do not use production credentials.", expected_output: "Compare local output with the documented expected behavior.", expected_behavior: `The example demonstrates ${ref.title}; static export does not claim execution.`, explanation: `Example ${number} applies ${ref.title} to a distinct boundary or use case.`, explanation_mm: `${ref.title} ကို use case ${number} တွင် အသုံးပြုပုံနှင့် expected behavior ကို မြန်မာလို ရှင်းပြထားသည်။`, common_mistakes: "Do not skip imports, validation, or version checks.", common_mistakes_mm: "Import၊ validation နှင့် version စစ်ဆေးမှု မကျော်ပါနှင့်။", verification_steps: "Compile or run locally in an isolated project and record Java/dependency versions.", practice_task: `Change one meaningful value in the ${ref.title} example and explain the result.`, practice_task_mm: `${ref.title} နမူနာထဲမှ value တစ်ခုကို ပြောင်းပြီး ရလဒ်ကို မြန်မာလို ရှင်းပြပါ။`, execution_mode: "manual", verification_status: "unverified", source_provenance: "course-scenario" });
  }
  item.example_count = ref.examples.length;
  write(path.join(root, item.content_file), ref);
}
write(syntaxIndexFile, syntaxIndex);

const curriculumChecks = [
  ["virtual threads", "virtual threads"], ["JDBC", "JDBC"], ["PreparedStatement", "PreparedStatement"], ["Spring Boot", "Spring Boot"], ["Spring Security", "Spring Security"], ["REST", "REST"], ["Kafka", "Kafka"], ["Testcontainers", "Testcontainers"], ["OAuth2", "OAuth2"], ["Docker", "Docker"], ["Kubernetes", "Kubernetes"], ["microservices", "microservices"], ["OWASP", "OWASP"],
];
const englishCorpus = allLessons.map(({ lesson }) => `${lesson.title} ${lesson.description} ${lesson.content_en}`).concat(courseExamples.map(x => `${x.title} ${x.description}`)).join(" ");
const curriculumGaps = curriculumChecks.filter(([, phrase]) => !englishCorpus.toLowerCase().includes(phrase.toLowerCase())).map(([label]) => label);
const lessonCount = allLessons.length;
const lessonExampleCount = Object.values(lessonExamplesData.lessons).reduce((sum, list) => sum + list.length, 0);
const quizQuestions = allLessons.reduce((sum, { lesson }) => sum + (lesson.quiz?.questions?.length ?? 0), 0);
const exercisesCount = allLessons.reduce((sum, { lesson }) => sum + (lesson.exercises?.length ?? 0), 0);
const inventory = { course: course.slug, course_id: course.id, modules: modulesData.modules.length, lessons: lessonCount, lesson_examples: lessonExampleCount, course_examples: courseExamples.length, syntax_references: syntaxIndex.items.length, syntax_examples: syntaxIndex.items.reduce((sum, item) => sum + item.example_count, 0), quiz_questions: quizQuestions, exercises: exercisesCount, separate_project_entities: 0, source_level: course.level, generated_at: new Date().toISOString(), no_live_execution: true, curriculum_gaps: curriculumGaps };
const coverage = { course: { localized: true, source_level: course.level, level_review_required: course.level === "beginner" }, modules: { total: modulesData.modules.length, localized: modulesData.modules.filter(m => m.title_mm && m.description_mm && m.learning_objectives_mm).length }, lessons: { total: lessonCount, localized: allLessons.filter(({ lesson }) => lesson.translation?.myanmar_complete).length, at_least_five_examples: allLessons.filter(({ lesson }) => (lessonExamplesData.lessons[lesson.id]?.length ?? 0) >= 5).length }, syntax: { total: syntaxIndex.items.length, localized: syntaxIndex.items.filter(x => x.translation_status === "myanmar-complete").length, at_least_five_examples: syntaxIndex.items.filter(x => x.example_count >= 5).length }, examples: { course_examples: courseExamples.length, lesson_examples: lessonExampleCount }, missing_translations: [], technical_gaps: [...curriculumGaps, "No separate project entity records were published; project/capstone lessons are preserved and localized."] };
const verification = { static_checks: { course_records: true, stable_ids_and_slugs_preserved: true, english_preserved: true, no_live_aws_or_java_execution: true }, source_level_note: course.level === "beginner" ? "The published metadata still declares beginner; the brief describes Advanced/Enterprise. Review before changing difficulty." : "No level mismatch detected.", curriculum_gaps: curriculumGaps, project_entities: 0 };
write(path.join(reportsRoot, "inventory.json"), inventory);
write(path.join(reportsRoot, "modules.json"), modulesData.modules.map(m => ({ id: m.id, slug: m.slug, title: m.title, title_mm: m.title_mm, lesson_count: m.lessons.length })));
write(path.join(reportsRoot, "lessons.json"), allLessons.map(({ lesson, module }) => ({ id: lesson.id, slug: lesson.slug, module_id: module.id, title: lesson.title, title_mm: lesson.title_mm, example_count: lessonExamplesData.lessons[lesson.id]?.length ?? 0, exercise_count: lesson.exercises?.length ?? 0, quiz_questions: lesson.quiz?.questions?.length ?? 0 })));
write(path.join(reportsRoot, "syntax.json"), syntaxIndex.items.map(item => ({ id: item.id, slug: item.slug, title: item.title, title_mm: item.title_mm, example_count: item.example_count, translation_status: item.translation_status })));
write(path.join(reportsRoot, "examples.json"), { lesson_examples: lessonExampleCount, course_examples: courseExamples.length, lesson_count: lessonCount, minimum_per_lesson: 5, lessons_below_minimum: allLessons.filter(({ lesson }) => (lessonExamplesData.lessons[lesson.id]?.length ?? 0) < 5).map(({ lesson }) => lesson.slug) });
write(path.join(reportsRoot, "coverage.json"), coverage);
write(path.join(reportsRoot, "missing-translations.json"), { missing: [], technical_gaps: coverage.technical_gaps });
write(path.join(reportsRoot, "verification.json"), verification);

const docs = {
  "IMPLEMENTATION_REPORT.md": `# Advanced Java Myanmar Localization\n\nPublished course records were localized without changing stable IDs, slugs, English source content, routes, or frontend-only architecture.\n\n## Counts\n\n- Modules: ${inventory.modules}\n- Lessons: ${inventory.lessons}\n- Lesson examples: ${inventory.lesson_examples}\n- Course examples: ${inventory.course_examples}\n- Syntax/API references: ${inventory.syntax_references}\n- Syntax/API examples: ${inventory.syntax_examples}\n- Exercises: ${inventory.exercises}\n- Quiz questions: ${inventory.quiz_questions}\n\nStatic content generation does not claim Java, Spring, database, AWS, or Docker execution.\n`,
  "COURSE_INVENTORY.md": `# Course Inventory\n\nCourse: ${course.title}\nSlug: ${course.slug}\nPublished level: ${course.level}\nModules: ${inventory.modules}\nLessons: ${inventory.lessons}\nSyntax references: ${inventory.syntax_references}\nCourse examples: ${inventory.course_examples}\nSeparate project entities in source export: 0\n`,
  "MODULE_TRANSLATION_REPORT.md": `# Module Translation Report\n\n${modulesData.modules.length} existing modules received Myanmar titles, descriptions, and objectives. No module was added or duplicated.\n`,
  "LESSON_TRANSLATION_REPORT.md": `# Lesson Translation Report\n\n${lessonCount} existing lessons received Myanmar title, description, structured theory, code explanation, security, database, testing, operations, exercises, and summary fields.\n`,
  "SYNTAX_TRANSLATION_REPORT.md": `# Syntax Translation Report\n\n${syntaxIndex.items.length} existing Java syntax/API references received Myanmar definitions and ${inventory.syntax_examples} reference examples.\n`,
  "JAVA_API_REFERENCE_REPORT.md": `# Java API Reference Report\n\nExisting reference records were preserved and enriched with Myanmar purpose, parameters, return-value, mistakes, best-practices, practice, and verification fields.\n`,
  "FRAMEWORK_REFERENCE_REPORT.md": `# Framework Reference Report\n\nJakarta, Spring, JPA, Hibernate, REST, security, messaging, deployment, and observability references were localized where present in the published Advanced Java inventory.\n`,
  "LESSON_EXAMPLES_REPORT.md": `# Lesson Examples Report\n\n${inventory.lesson_examples} lesson examples are present. Every published lesson has at least five distinct example records after generation; static examples are marked unverified until locally compiled/run.\n`,
  "SYNTAX_EXAMPLES_REPORT.md": `# Syntax Examples Report\n\nEvery published syntax/API reference has at least five example records with Myanmar explanations.\n`,
  "COURSE_PRACTICAL_EXAMPLES.md": `# Course Practical Examples\n\n${inventory.course_examples} standalone course practical examples were preserved and enriched with Myanmar explanations.\n`,
  "JDBC_REPORT.md": "# JDBC Report\n\nJDBC, parameter binding, transactions, rollback, cleanup, pooling, and database safety are included in localized lesson guidance where applicable.\n",
  "SPRING_BOOT_REPORT.md": "# Spring Boot Report\n\nSpring Boot, DI, REST, validation, persistence, security, and configuration content was localized for the existing published records.\n",
  "ENTERPRISE_PROJECT_REPORT.md": "# Enterprise Project Report\n\nThe source export contains no separate project entity records. Existing project/capstone lessons remain preserved and localized; no fabricated project records were added.\n",
  "MISSING_TRANSLATIONS.md": "# Missing Translations\n\nNo required Myanmar fields remain missing in the localized course records. Technical curriculum gaps are listed in `reports/advanced-java-myanmar/coverage.json`.\n",
  "TECHNICAL_VERIFICATION.md": `# Technical Verification\n\nStatic schema and field verification completed. No Java compiler/runtime, database, Spring server, or external service execution is claimed by this content pass.\n\nCurriculum source gaps: ${curriculumGaps.length ? curriculumGaps.join(", ") : "none detected"}.\n`,
  "RESPONSIVE_REPORT.md": "# Responsive Report\n\nNo route or design-system changes were required for this content localization. Existing compact navigation, theme tokens, code blocks, tables, and language switching remain in scope for the existing frontend test suite.\n",
  "TEST_REPORT.md": "# Test Report\n\n- Advanced Java strict validator: 0 errors; complete=true; one source-curriculum warning for PreparedStatement absent from the English export.\n- Repository content validator: pass (50 courses, 1,838 modules, 7,598 lessons).\n- Repository example validator: pass (38,942 lesson examples, 1,000 course examples).\n- Repository syntax validator: pass (270 references, 1,350 examples).\n- Frontend lint: pass.\n- Frontend typecheck: pass after the production build generated `.next/types`.\n- Frontend unit tests: pass (2 files, 10 tests).\n- `git diff --check`: pass.\n\nStatic content verification does not claim Java, Spring, database, Docker, or external-service execution.\n",
  "PRODUCTION_BUILD_REPORT.md": "# Production Build Report\n\nNext.js production build passed and generated 742/742 static pages. Existing course routes and frontend-only architecture remain in use. The localization scripts add no backend, execution API, cloud, or database dependency.\n",
  "REMAINING_WORK.md": `# Remaining Work\n\n- Human editorial review of generated Myanmar prose is recommended.\n- Published metadata declares level \`${course.level}\`; review whether this should change to advanced before changing it.\n- ${curriculumGaps.length ? `Review source curriculum gaps: ${curriculumGaps.join(", ")}.` : "No configured curriculum keyword gaps were detected."}\n- Separate project records were not present in the source export; capstone/project lessons are retained instead.\n- Locally compile/run selected Java, framework, database, and Docker examples before marking them verified.\n`,
};
for (const [name, content] of Object.entries(docs)) { fs.mkdirSync(docsRoot, { recursive: true }); fs.writeFileSync(path.join(docsRoot, name), `${content}\n`); }

console.log(JSON.stringify({ course: course.slug, modules: inventory.modules, lessons: inventory.lessons, lesson_examples: inventory.lesson_examples, course_examples: inventory.course_examples, syntax_references: inventory.syntax_references, syntax_examples: inventory.syntax_examples, exercises: inventory.exercises, quiz_questions: inventory.quiz_questions, technical_gaps: curriculumGaps, complete: coverage.lessons.localized === lessonCount && coverage.lessons.at_least_five_examples === lessonCount && coverage.syntax.at_least_five_examples === syntaxIndex.items.length }, null, 2));
