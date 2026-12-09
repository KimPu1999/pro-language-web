import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../apps/platform/content/courses/", import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "index.json"), "utf8"));

const headings = new Set([
  "Introduction", "Learning objectives", "Prerequisites", "Detailed theory", "Detailed theory and real-world example",
  "Detailed theory and syntax", "Visual explanation", "Diagram", "Key definitions", "Technical definitions", "Syntax example",
  "Syntax and theory", "HTML syntax", "CSS syntax", "HTML example", "CSS example", "Code example", "Complete example",
  "Step-by-step setup", "Portable VS Code workspace examples", "Troubleshooting", "Expected output", "Browser preview",
  "Line-by-line explanation", "Additional complete example", "Explanation", "Common mistakes", "Accessibility guidance",
  "Best practices", "Practice exercises", "Exercises", "Myanmar explanation", "Summary", "Next lesson",
]);

const levelFor = (index, total) => {
  const ratio = total <= 1 ? 0 : index / (total - 1);
  return ratio < 0.25 ? "beginner" : ratio < 0.55 ? "intermediate" : ratio < 0.8 ? "advanced" : "professional";
};

const slugify = value => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72);
const local = en => ({ en: String(en).trim() });
const stableId = key => {
  const hex = crypto.createHash("sha256").update(key).digest("hex").slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};
const readJson = file => JSON.parse(fs.readFileSync(file, "utf8"));

function sectionMap(content) {
  const result = new Map();
  let current = "";
  let inFence = false;
  for (const raw of String(content ?? "").replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    if (line.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (!line) continue;
    if (inFence) continue;
    if (headings.has(line) || line.startsWith("Complete C program — ")) {
      current = line;
      if (!result.has(current)) result.set(current, []);
      continue;
    }
    if (line === "Solution:") continue;
    if (current) result.get(current).push(line.replace(/^[-*]\s+/, "").replace(/^\d+[.)]\s+/, ""));
  }
  return new Map([...result].map(([key, values]) => [key, values.join(" ").trim()]));
}

function compact(value, limit = 420) {
  const normalized = String(value ?? "").replace(/\s+/g, " ").trim();
  return normalized.length > limit ? `${normalized.slice(0, limit - 1).trimEnd()}…` : normalized;
}

function sentenceSeeds(lesson, sections) {
  const seeds = [];
  const preferred = [
    "Introduction", "Detailed theory and real-world example", "Detailed theory and syntax", "Visual explanation", "Diagram",
    "Key definitions", "Technical definitions", "Syntax example", "Syntax and theory", "HTML syntax", "CSS syntax",
    "Expected output", "Browser preview", "Line-by-line explanation", "Explanation", "Common mistakes",
    "Accessibility guidance", "Best practices", "Practice exercises", "Exercises", "Troubleshooting", "Summary",
  ];
  for (const name of preferred) {
    const value = sections.get(name);
    if (value && value.length >= 24) seeds.push({ source: name, text: compact(value) });
  }
  const body = compact([...sections.values()].join(" "), 3200);
  const sentences = body.split(/(?<=[.!?])\s+/).map(item => item.trim()).filter(item => item.length >= 24);
  for (const text of sentences) if (!seeds.some(seed => seed.text === text)) seeds.push({ source: "Authored lesson explanation", text });
  if (!seeds.length) seeds.push({ source: "Lesson description", text: compact(lesson.description || lesson.title) });
  return seeds;
}

function sourceLanguage(course, lesson, codeExample) {
  if (codeExample?.language) return codeExample.language;
  const technology = course.language?.slug || course.technology_name || "conceptual";
  return technology || "conceptual";
}

function executionMode(language, hasSource) {
  if (!hasSource) return "conceptual";
  if (["html", "css", "javascript"].includes(String(language).toLowerCase())) return "browser";
  if (["python", "typescript", "php"].includes(String(language).toLowerCase())) return "external";
  return "manual";
}

function filenameFor(lesson, language, filename, index) {
  if (filename) return filename;
  const extensions = { javascript: "js", typescript: "ts", python: "py", html: "html", css: "css", java: "java", c: "c", cpp: "cpp", "c++": "cpp", csharp: "cs", php: "php", dart: "dart", sql: "sql", bash: "sh", shell: "sh" };
  const extension = extensions[String(language).toLowerCase()] || "txt";
  return `${slugify(lesson.slug)}-${index + 1}.${extension}`;
}

function baseFields({ id, course, lesson, module, order, scope, title, objective, description, language, sourceCode, filename, expected, explanation, concepts, practice, level, provenance }) {
  const hasSource = Boolean(sourceCode?.trim());
  return {
    id,
    slug: `${slugify(`${lesson.slug}-${scope}-${title}`).slice(0, 58)}-${order}-${id.slice(0, 8)}`,
    course_id: course.id,
    course_slug: course.slug,
    module_id: module?.id,
    lesson_id: scope === "lesson" ? lesson.id : undefined,
    lesson_slug: lesson.slug,
    scope,
    order,
    level,
    title: local(title),
    objective: local(objective),
    description: local(description),
    language,
    filename: filename ?? null,
    source_code: sourceCode ?? null,
    expected_behavior: expected ? local(expected) : null,
    explanation: explanation.filter(Boolean).map(local),
    key_concepts: concepts.filter(Boolean).map(local),
    common_mistakes: [],
    best_practices: [],
    practice_task: practice ? local(practice) : undefined,
    solution: null,
    execution_mode: executionMode(language, hasSource),
    verification_status: "unverified",
    source_provenance: provenance,
  };
}

function lessonExamples(course, module, lesson, lessonIndex, lessonCount) {
  const sections = sectionMap(lesson.content_en);
  const seeds = sentenceSeeds(lesson, sections);
  const existing = (lesson.code_examples ?? []).map((example, index) => baseFields({
    id: stableId(`${course.id}:lesson:${lesson.id}:authored:${example.id || index}`),
    course, module, lesson, order: index + 1, scope: "lesson", level: levelFor(lessonIndex, lessonCount),
    title: example.title || `${lesson.title} — authored code example ${index + 1}`,
    objective: `Read and reason about the ${lesson.title} example.`,
    description: example.description || lesson.description || `Authored ${lesson.title} source example.`,
    language: sourceLanguage(course, lesson, example), sourceCode: example.code, filename: filenameFor(lesson, example.language, example.filename, index),
    expected: example.description || sections.get("Expected output") || sections.get("Browser preview"),
    explanation: [example.description || lesson.description || `This example demonstrates ${lesson.title}.`],
    concepts: [lesson.title, example.language],
    practice: `Change one input in this authored ${lesson.title} example and compare the result with the explanation.`,
    provenance: "authored",
  }));
  const output = [...existing];
  const labels = [
    ["Concept walkthrough", "Use the authored explanation to identify the main idea and its role in the lesson."],
    ["Expected behavior check", "Predict the observable behavior described by the lesson before trying the example."],
    ["Mistake diagnosis", "Use the lesson guidance to diagnose what would go wrong if this rule were omitted."],
    ["Practice variation", "Adapt the lesson scenario to a nearby input or requirement while preserving the same concept."],
    ["Applied scenario", "Connect the lesson concept to the concrete scenario described in the authored material."],
  ];
  let seedIndex = 0;
  while (output.length < 5) {
    const [label, fallback] = labels[output.length % labels.length];
    const seed = seeds[seedIndex % seeds.length];
    seedIndex += 1;
    const order = output.length + 1;
    const expected = seed.source === "Expected output" || seed.source === "Browser preview" ? seed.text : `Expected behavior from the authored ${seed.source.toLowerCase()}: ${seed.text}`;
    output.push(baseFields({
      id: stableId(`${course.id}:lesson:${lesson.id}:supplement:${order}`),
      course, module, lesson, order, scope: "lesson", level: levelFor(lessonIndex, lessonCount),
      title: `${lesson.title} — ${label}`,
      objective: `${label} for ${lesson.title}.`,
      description: `${seed.source}: ${seed.text}`,
      language: sourceLanguage(course, lesson), sourceCode: null,
      expected, explanation: [seed.text, fallback], concepts: [lesson.title, seed.source],
      practice: `Write a small variation of the ${lesson.title} scenario using the same rule, then explain your expected behavior.`,
      provenance: "authored-lesson-content",
    }));
  }
  return output.slice(existing.length);
}

function courseExamples(course, lessons, modulesByLesson) {
  const scenarioNames = ["guided scenario", "debugging scenario", "design scenario", "integration scenario", "review scenario"];
  return lessons.slice(0, 20).map((lesson, index) => {
    const sections = sectionMap(lesson.content_en);
    const seed = sentenceSeeds(lesson, sections)[0];
    const level = ["beginner", "beginner", "beginner", "beginner", "beginner", "intermediate", "intermediate", "intermediate", "intermediate", "intermediate", "advanced", "advanced", "advanced", "advanced", "advanced", "professional", "professional", "professional", "professional", "professional"][index];
    const scenario = scenarioNames[index % scenarioNames.length];
    return baseFields({
      id: stableId(`${course.id}:course-example:${index + 1}`), course, lesson, module: modulesByLesson.get(lesson.id), order: index + 1,
      scope: "course", level, title: `${lesson.title} — ${scenario}`,
      objective: `Apply ${lesson.title} in a standalone ${scenario} for the ${course.title} course.`,
      description: `${seed.source}: ${seed.text}`,
      language: sourceLanguage(course, lesson), sourceCode: null,
      expected: `Use the authored ${seed.source.toLowerCase()} as the evidence for your expected behavior: ${seed.text}`,
      explanation: [seed.text, `This is a course-level practice scenario anchored to the published lesson “${lesson.title}”, not a claim that the scenario has been executed in the browser.`],
      concepts: [lesson.title, course.language?.name || course.technology_name || course.slug],
      practice: `Complete the ${scenario} independently, record your assumptions, and compare them with the referenced lesson guidance.`,
      provenance: "course-scenario",
    });
  });
}

let courseCount = 0;
let lessonCount = 0;
for (const course of catalog.courses.filter(item => item.published)) {
  const courseDir = path.join(root, course.slug);
  const moduleFile = readJson(path.join(courseDir, "modules.json"));
  const modulesByLesson = new Map();
  const lessons = [];
  for (const module of moduleFile.modules ?? []) {
    for (const meta of module.lessons ?? []) {
      const lesson = readJson(path.join(courseDir, meta.content_file));
      lessons.push(lesson);
      modulesByLesson.set(lesson.id, module);
    }
  }
  const examplesByLesson = {};
  lessons.forEach((lesson, index) => {
    examplesByLesson[lesson.id] = lessonExamples(course, modulesByLesson.get(lesson.id), lesson, index, lessons.length);
  });
  const examplesDir = path.join(courseDir, "examples");
  fs.mkdirSync(examplesDir, { recursive: true });
  fs.writeFileSync(path.join(examplesDir, "lesson-examples.json"), `${JSON.stringify({ course_id: course.id, course_slug: course.slug, lessons: examplesByLesson }, null, 2)}\n`);
  fs.writeFileSync(path.join(examplesDir, "course-examples.json"), `${JSON.stringify(courseExamples(course, lessons, modulesByLesson), null, 2)}\n`);
  courseCount += 1;
  lessonCount += lessons.length;
}

console.log(JSON.stringify({ courses: courseCount, lessons: lessonCount, generated_course_examples: courseCount * 20, generated_lesson_example_sets: lessonCount }, null, 2));
