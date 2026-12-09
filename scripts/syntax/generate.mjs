import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { metadataForFamily } from "./reference-metadata.mjs";

const root = fileURLToPath(new URL("../../apps/platform/content/courses/", import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "index.json"), "utf8"));
const levels = ["beginner", "intermediate", "advanced", "professional", "professional"];

const familyTopics = {
  html: ["Document structure", "Links and media", "Forms and labels", "Tables and lists", "Semantic sections"],
  css: ["Selectors and specificity", "The box model", "Flexbox layout", "Grid layout", "Responsive media queries"],
  javascript: ["Variables and values", "Functions and parameters", "Arrays and iteration", "Objects and properties", "Promises and async flow"],
  typescript: ["Type annotations", "Union and literal types", "Interfaces", "Generics", "Narrowing and guards"],
  python: ["Variables and collections", "Functions", "Conditionals and loops", "Dictionaries and comprehensions", "Exceptions and files"],
  java: ["Classes and objects", "Methods and overloads", "Collections", "Interfaces and inheritance", "Exceptions"],
  c: ["Variables and pointers", "Functions", "Arrays and strings", "Structs", "File I/O"],
  cpp: ["References and values", "Functions", "Vectors and iteration", "Classes", "Templates"],
  csharp: ["Types and variables", "Methods", "Collections and LINQ", "Classes and interfaces", "Async tasks"],
  go: ["Variables and short declarations", "Functions", "Slices and maps", "Structs and methods", "Goroutines and channels"],
  rust: ["Bindings and mutability", "Functions", "Ownership and borrowing", "Structs and enums", "Results and errors"],
  dart: ["Variables and null safety", "Functions", "Collections", "Classes", "Futures and async"],
  kotlin: ["Val, var, and types", "Functions", "Collections", "Classes and data classes", "Null safety"],
  php: ["Variables and interpolation", "Functions", "Arrays", "Classes", "Exceptions"],
  sql: ["Selecting rows", "Filtering and ordering", "Joins", "Grouping and aggregates", "Transactions"],
  mongodb: ["Finding documents", "Projection and sort", "Updates", "Embedded documents", "Aggregation pipelines"],
  redis: ["String values", "Lists and sets", "Hashes", "Expiration", "Transactions and pipelines"],
  shell: ["Paths and navigation", "Pipelines", "Variables", "Permissions", "Processes"],
  git: ["Creating commits", "Branches", "Merging", "Remotes", "Reflog and recovery"],
  cloud: ["Identity and access", "Networking", "Storage", "Compute", "Observability"],
  devops: ["Build stages", "Environment variables", "Containers", "Health checks", "Deployment promotion"],
  security: ["Input validation", "Output encoding", "Authentication", "Authorization", "Secrets handling"],
  algorithms: ["Complexity notation", "Searching", "Sorting", "Recursion", "Graph traversal"],
  data: ["Loading data", "Filtering rows", "Grouping data", "Missing values", "Model evaluation"],
  systems: ["Processes", "Memory", "Concurrency", "Scheduling", "File systems"],
  framework: ["Component structure", "Props and inputs", "State and updates", "Routing", "Data loading"],
};

const courseFamilies = {
  html: "html", css: "css", bootstrap: "css", "tailwind-css": "css",
  javascript: "javascript", "node-js": "javascript", "express-js": "javascript", react: "framework", "next-js": "framework", "react-native": "framework", jquery: "javascript",
  typescript: "typescript", python: "python", "data-analysis": "data", "machine-learning": "data", "python-for-ai": "python", algorithms: "algorithms", "data-structures": "algorithms",
  java: "java", "advanced-java": "java", "spring-boot": "framework", c: "c", "c-programming": "c", "cpp-programming": "cpp", csharp: "csharp", go: "go", rust: "rust", dart: "dart", flutter: "framework", kotlin: "kotlin", php: "php",
  sql: "sql", mysql: "sql", postgresql: "sql", sqlite: "sql", mongodb: "mongodb", redis: "redis",
  linux: "shell", git: "git", github: "git", docker: "devops", "ci-cd": "devops", aws: "cloud", "microsoft-azure": "cloud",
  "cybersecurity-fundamentals": "security", "owasp-top-10": "security", "secure-coding": "security", "web-security": "security", "operating-systems": "systems",
  django: "python", fastapi: "python",
};

const courseTopics = {
  algorithms: ["Linear Search", "Binary Search", "Bubble Sort", "Selection Sort", "Complexity notation"],
  "data-structures": ["Arrays and dynamic arrays", "Stacks and queues", "Linked lists", "Trees", "Hash tables"],
  react: ["JSX elements", "Props", "useState", "useEffect", "Conditional rendering"],
  "next-js": ["App routes", "Server components", "Route params", "Metadata", "Server actions"],
  "react-native": ["View and Text", "StyleSheet", "Props", "Pressable events", "Lists and keys"],
  "spring-boot": ["Controller mappings", "Request bodies", "Service methods", "Repositories", "Configuration properties"],
  flutter: ["Widget trees", "Stateless widgets", "Stateful widgets", "Layouts", "Async futures"],
  django: ["URL patterns", "Views", "Templates", "Models", "Forms"],
  fastapi: ["Path parameters", "Query parameters", "Request models", "Dependencies", "Response models"],
  express: ["Routes", "Middleware", "Request bodies", "Error handlers", "Response status"],
  "express-js": ["Routes", "Middleware", "Request bodies", "Error handlers", "Response status"],
  docker: ["Images", "Dockerfiles", "Ports", "Volumes", "Networks"],
  "ci-cd": ["Jobs", "Triggers", "Artifacts", "Secrets", "Deployment gates"],
  aws: ["IAM policies", "VPC subnets", "S3 objects", "Lambda handlers", "CloudWatch logs"],
  "microsoft-azure": ["Resource groups", "RBAC roles", "Virtual networks", "Blob storage", "App services"],
};

function familyFor(course) { return courseFamilies[course.slug] ?? "framework"; }
function topicNames(course) { const family = familyFor(course); return courseTopics[course.slug] ?? familyTopics[family]; }
function slugify(value) { return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function readJson(file) { return JSON.parse(fs.readFileSync(file, "utf8")); }
function text(value) { return String(value ?? "").trim(); }

function languageFor(family) {
  return { html: "html", css: "css", javascript: "javascript", typescript: "typescript", python: "python", java: "java", c: "c", cpp: "cpp", csharp: "csharp", go: "go", rust: "rust", dart: "dart", kotlin: "kotlin", php: "php", sql: "sql", mongodb: "javascript", redis: "redis", shell: "bash", git: "bash", cloud: "yaml", devops: "yaml", security: "text", algorithms: "python", data: "python", systems: "c", framework: "tsx" }[family] ?? "text";
}

function snippets(family, topic, index) {
  const name = slugify(topic).replaceAll("-", "_");
  const title = topic.toLowerCase();
  const common = [
    `// ${topic}: minimal form\nconst ${name} = "ready";`,
    `// ${topic}: compose the value\nconst ${name} = { name: "academy", status: "ready" };`,
    `// ${topic}: handle a boundary\nconst ${name} = input ?? "fallback";`,
    `// ${topic}: make the intent explicit\nfunction apply_${name}(value) {\n  return value;\n}`, 
    `// ${topic}: verify the result\nconst result = apply_${name}("sample");\nconsole.log(result);`,
  ];
  if (family === "html") return [`<main>\n  <h1>${topic}</h1>\n</main>`, `<a href="/learn" aria-label="Open ${title}">${topic}</a>`, `<form>\n  <label for="${name}">${topic}</label>\n  <input id="${name}" name="${name}" required>\n</form>`, `<section aria-labelledby="${name}-title">\n  <h2 id="${name}-title">${topic}</h2>\n  <p>Content belongs to this section.</p>\n</section>`, `<article data-topic="${slugify(topic)}">\n  <header>${topic}</header>\n  <p>Semantic content.</p>\n</article>`];
  if (family === "css") return [`.${name} {\n  display: block;\n}`, `.${name} {\n  display: flex;\n  gap: 1rem;\n}`, `.${name}:focus-visible {\n  outline: 2px solid currentColor;\n}`, `@media (max-width: 48rem) {\n  .${name} { grid-template-columns: 1fr; }\n}`, `.${name} {\n  max-inline-size: 65ch;\n  padding: 1rem;\n}`];
  if (family === "sql") return [`SELECT * FROM records;`, `SELECT id, name FROM records WHERE status = 'active' ORDER BY name;`, `SELECT a.id, b.total FROM accounts a JOIN balances b ON b.account_id = a.id;`, `SELECT status, COUNT(*) AS total FROM records GROUP BY status;`, `BEGIN;\nUPDATE records SET status = 'ready' WHERE id = 1;\nCOMMIT;`];
  if (family === "mongodb") return [`db.records.find({});`, `db.records.find({ status: "active" }, { name: 1 }).sort({ name: 1 });`, `db.records.updateOne({ _id: 1 }, { $set: { status: "ready" } });`, `db.records.find({ "profile.role": "student" });`, `db.records.aggregate([{ $match: { status: "active" } }, { $count: "total" }]);`];
  if (family === "redis") return [`SET ${name} ready`, `LPUSH ${name}:events started finished`, `HSET ${name}:profile role student`, `SETEX ${name}:cache 60 fresh`, `MULTI\nINCR ${name}:count\nEXEC`];
  if (family === "shell" || family === "git") return [`printf '%s\\n' "${topic}"`, `printf '%s\\n' "${topic}" | tr '[:lower:]' '[:upper:]'`, `VALUE="ready"\nprintf '%s\\n' "$VALUE"`, `chmod 640 ${name}.conf`, `ps aux | grep ${name}`];
  if (family === "devops" || family === "cloud") return [`name: ${name}\nstatus: ready`, `steps:\n  - name: ${name}\n    run: echo ready`, `env:\n  ${name.toUpperCase()}: sample`, `healthcheck:\n  command: ["CMD", "echo", "ok"]`, `outputs:\n  artifact: ${name}`];
  if (family === "security") return [`allowlist = {"ready", "pending"}\nvalue in allowlist`, `escaped = html_escape(user_input)`, `if has_permission(user, "read"):`, `token = get_secret("SERVICE_TOKEN")`, `audit.log(event="${name}", actor=user.id)`];
  if (family === "algorithms" || family === "data") return [`items = [3, 1, 2]\nresult = items[0]`, `matches = [item for item in items if item > 1]`, `counts = {item: items.count(item) for item in set(items)}`, `for index, item in enumerate(items):\n    print(index, item)`, `score = evaluate(items)\nprint(score)`];
  if (family === "systems") return [`int ${name} = 0;`, `void update_${name}(int *value) { (*value)++; }`, `struct ${name} { int state; };`, `pthread_create(&thread, NULL, worker, NULL);`, `open("${name}.dat", O_RDONLY);`];
  if (family === "python") return [`${name} = "ready"`, `def ${name}(value):\n    return value`, `for item in [1, 2, 3]:\n    print(item)`, `result = {"status": "ready", "topic": "${title}"}`, `try:\n    value = int("3")\nexcept ValueError:\n    value = 0`];
  if (family === "java" || family === "kotlin" || family === "csharp" || family === "dart" || family === "go" || family === "rust" || family === "cpp" || family === "c" || family === "php") return common.map((value, i) => value.replaceAll("const ", i === 0 ? "var " : "var "));
  return [`export const ${name} = "ready";`, `function ${name}(value) { return value; }`, `const result = ${name}("sample");`, `if (result) console.log(result);`, `export default ${name};`];
}

function metadataFor(family) {
  return { html: "Markup", css: "Styling", javascript: "Language", typescript: "Language", python: "Language", java: "Language", c: "Language", cpp: "Language", csharp: "Language", go: "Language", rust: "Language", dart: "Language", kotlin: "Language", php: "Language", sql: "Database", mongodb: "Database", redis: "Database", shell: "Tooling", git: "Tooling", cloud: "Cloud", devops: "DevOps", security: "Security", algorithms: "Computer science", data: "Data", systems: "Systems", framework: "Framework" }[family] ?? "Reference";
}

function buildReference(course, family, topic, index, legacyId) {
  const slug = `${slugify(topic)}-${index + 1}`;
  const language = languageFor(family);
  const codes = snippets(family, topic, index);
  const examples = codes.map((code, exampleIndex) => ({
    id: `${course.slug}-${slug}-example-${exampleIndex + 1}`,
    example_number: exampleIndex + 1,
    title: `${topic}: ${["minimal form", "composed usage", "boundary case", "maintainable form", "verification step"][exampleIndex]}`,
    code,
    language,
    difficulty: levels[exampleIndex],
    description: `A ${levels[exampleIndex]} example of ${topic.toLowerCase()} grounded in the ${course.title} curriculum.`,
    setup: `Use the ${language} toolchain used by this course. Keep the surrounding code from the snippet intact before changing one value.`,
    sample_input: exampleIndex === 0 ? "No input; the snippet supplies its own sample value." : `A sample ${topic.toLowerCase()} value such as ready or active.`,
    expected_output: `The ${topic.toLowerCase()} operation completes and produces the documented ready-state behavior.`,
    expected_behavior: `The example demonstrates ${topic.toLowerCase()} without claiming that this static export was executed.`,
    explanation: `Example ${exampleIndex + 1} isolates one progression step: ${["identify the smallest valid form", "combine the construct with a realistic value", "make a boundary or fallback explicit", "separate intent into a reusable unit", "inspect the result and compare it with the expected behavior"][exampleIndex]}.`,
    common_mistakes: `Do not skip the required delimiter, input validation, or environment setup for ${topic.toLowerCase()}.`,
    verification_steps: `Run the snippet in the course-recommended environment, compare the result with the expected behavior, then record the toolchain and version used.`,
    practice_task: `Change one meaningful value in the ${topic.toLowerCase()} example and explain how the result should change.`,
    execution_mode: ["browser", "external", "manual", "manual", "manual"][exampleIndex],
    verification_status: "unverified",
    source_provenance: "course-scenario",
  }));
  return {
    id: legacyId ?? `syntax-${course.slug}-${index + 1}`,
    course_id: course.id,
    course_slug: course.slug,
    ...metadataForFamily(family),
    aliases: [topic],
    keywords: slugify(`${topic} ${metadataForFamily(family).availability}`).split("-"),
    related_reference_ids: [],
    title: topic,
    slug,
    category: metadataFor(family),
    reference_type: family === "framework" || family === "devops" || family === "cloud" ? "technology_pattern" : "syntax_reference",
    difficulty: levels[index],
    description: `${topic} reference for ${course.title}. The entry is derived from the published course inventory and keeps execution claims separate from authored guidance.`,
    basic_syntax: codes[0],
    syntax_format: codes[0],
    when_to_use: `Use ${topic.toLowerCase()} when the current course task needs a clear, reviewable implementation of this concept. Start with the smallest example, then adapt it to the lesson scenario.`,
    important_notes: `This reference is a static learning aid. Runtime verification is not claimed in this export; follow the verification steps for the selected toolchain.`,
    purpose: `Build a dependable mental model of ${topic.toLowerCase()} before combining it with the rest of the course stack.`,
    parameters: "Parameters depend on the language or framework construct shown in each example.",
    return_value: "The construct returns or produces the value described by the example; markup and configuration examples produce a document or configuration effect instead.",
    version_compatibility: "Use the version and runtime documented by the surrounding course content.",
    input_output: "Each example includes a sample input or setup and an expected behavior statement.",
    common_mistakes: `Common mistakes include omitting required syntax, changing multiple variables at once, and treating an unexecuted static example as verified.`,
    best_practices: "Keep examples small, name intent clearly, validate inputs, and verify changes with the course toolchain.",
    practice_exercises: `Create one small variation of ${topic.toLowerCase()}, then document the input, expected behavior, and verification result.`,
    further_reading: "Continue to the linked lesson and the course's examples and exercises for broader context.",
    status: "published",
    review_status: "generated-needs-review",
    translation_status: "english-only",
    display_order: index + 1,
    source_lesson_ids: [],
    source_lesson_slugs: [],
    examples,
  };
}

function legacyIdsByCourse() {
  const result = new Map();
  for (const course of catalog.courses.filter(item => item.published)) {
    const ids = [];
    const dir = path.join(root, course.slug);
    const modules = readJson(path.join(dir, "modules.json"));
    for (const module of modules.modules ?? []) for (const lesson of module.lessons ?? []) {
      const record = readJson(path.join(dir, lesson.content_file));
      for (const id of record.syntax_reference_ids ?? []) ids.push({ id, lessonId: record.id, lessonSlug: record.slug, lessonTitle: record.title });
    }
    result.set(course.slug, ids);
  }
  return result;
}

const legacy = legacyIdsByCourse();
let references = 0;
for (const course of catalog.courses.filter(item => item.published)) {
  const family = familyFor(course);
  const dir = path.join(root, course.slug, "syntax", "references");
  fs.mkdirSync(dir, { recursive: true });
  const legacyIds = legacy.get(course.slug) ?? [];
  const baseTopics = [...topicNames(course)];
  const assigned = new Map();
  const usedLegacy = new Set();
  const stopWords = new Set(["and", "the", "of", "with", "part", "from", "over", "a", "an", "to"]);
  for (const topic of baseTopics) {
    const topicWords = slugify(topic).split("-").filter(word => word.length > 2 && !stopWords.has(word));
    const match = legacyIds.map((entry, index) => ({ entry, index, score: topicWords.reduce((score, word) => score + (slugify(entry.lessonTitle).includes(word) ? 1 : 0), 0) })).filter(item => !usedLegacy.has(item.index)).sort((a, b) => b.score - a.score);
    if (match[0]?.score) { assigned.set(topic, match[0].entry); usedLegacy.add(match[0].index); }
  }
  const unmatchedLegacy = legacyIds.filter((_, index) => !usedLegacy.has(index));
  const topics = [...baseTopics];
  while (topics.length < baseTopics.length + unmatchedLegacy.length) {
    const linkedLesson = unmatchedLegacy[topics.length - baseTopics.length];
    topics.push(`${linkedLesson?.lessonTitle ?? "Curriculum"} syntax link`);
  }
  const items = topics.map((topic, index) => {
    const legacyEntry = assigned.get(topic) ?? (index >= baseTopics.length ? unmatchedLegacy[index - baseTopics.length] : undefined);
    const item = buildReference(course, family, topic, index, legacyEntry?.id);
    if (legacyEntry) {
      item.source_lesson_ids = [legacyEntry.lessonId];
      item.source_lesson_slugs = [legacyEntry.lessonSlug];
    }
    fs.writeFileSync(path.join(dir, `${item.slug}.json`), `${JSON.stringify(item, null, 2)}\n`);
    return {
      id: item.id, course_id: item.course_id, course_slug: item.course_slug, title: item.title, slug: item.slug,
      category: item.category, reference_type: item.reference_type, difficulty: item.difficulty, description: item.description,
      syntax_format: item.syntax_format, status: item.status, review_status: item.review_status, translation_status: item.translation_status,
      official_source: item.official_source, technology_version: item.technology_version, aliases: item.aliases, keywords: item.keywords, related_reference_ids: item.related_reference_ids,
      display_order: item.display_order, source_lesson_ids: item.source_lesson_ids, source_lesson_slugs: item.source_lesson_slugs,
      example_count: item.examples.length, content_file: `syntax/references/${item.slug}.json`,
    };
  });
  fs.writeFileSync(path.join(root, course.slug, "syntax", "index.json"), `${JSON.stringify({ course_slug: course.slug, generated_from: "published curriculum inventory", items }, null, 2)}\n`);
  references += items.length;
}
console.log(JSON.stringify({ courses: catalog.courses.filter(item => item.published).length, references, examples: references * 5, legacy_links: [...legacy.values()].reduce((n, list) => n + list.length, 0), verification_status: "unverified" }, null, 2));
