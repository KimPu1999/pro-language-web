import fs from "node:fs";
import path from "node:path";

const root = path.resolve("apps/platform/content/courses/c-programming");
const myanmar = /[\u1000-\u109f]/;
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const errors = [];
const missingCurriculumTopics = [];
const requireMyanmar = (value, context) => {
  if (!myanmar.test(String(value ?? "").trim())) errors.push(`${context}: missing Myanmar content`);
};
const requireText = (value, context) => {
  if (!String(value ?? "").trim()) errors.push(`${context}: empty required field`);
};

const course = read(path.join(root, "course.json"));
requireMyanmar(course.title_mm, "course.title_mm");
requireMyanmar(course.description_mm, "course.description_mm");
requireMyanmar(course.short_description_mm, "course.short_description_mm");
for (const [index, outcome] of (course.outcomes_mm ?? []).entries()) requireMyanmar(outcome, `course.outcomes_mm[${index}]`);
for (const [index, requirement] of (course.requirements_mm ?? []).entries()) requireMyanmar(requirement, `course.requirements_mm[${index}]`);

const modules = read(path.join(root, "modules.json")).modules ?? [];
let lessons = 0;
let lessonExamples = 0;
let courseExamples = 0;
let syntaxReferences = 0;
let syntaxExamples = 0;
let quizzes = 0;
let exercises = 0;

for (const [moduleIndex, module] of modules.entries()) {
  requireMyanmar(module.title_mm, `module[${moduleIndex}].title_mm`);
  requireMyanmar(module.description_mm, `module[${moduleIndex}].description_mm`);
  requireMyanmar(module.learning_objectives_mm, `module[${moduleIndex}].learning_objectives_mm`);
  for (const [lessonIndex, meta] of (module.lessons ?? []).entries()) {
    lessons += 1;
    const file = path.join(root, meta.content_file);
    if (!fs.existsSync(file)) { errors.push(`${meta.slug}: missing lesson file`); continue; }
    const lesson = read(file);
    requireMyanmar(lesson.title_mm, `${meta.slug}.title_mm`);
    requireMyanmar(lesson.description_mm, `${meta.slug}.description_mm`);
    requireMyanmar(lesson.content_mm, `${meta.slug}.content_mm`);
    if (String(lesson.content_mm ?? "").length < 800) errors.push(`${meta.slug}.content_mm: too short for a complete lesson`);
    if (lesson.translation?.myanmar_complete !== true) errors.push(`${meta.slug}: translation.myanmar_complete is not true`);
    for (const [index, example] of (lesson.code_examples ?? []).entries()) {
      requireMyanmar(example.title_mm, `${meta.slug}.code_examples[${index}].title_mm`);
      requireMyanmar(example.description_mm, `${meta.slug}.code_examples[${index}].description_mm`);
    }
    for (const [index, exercise] of (lesson.exercises ?? []).entries()) {
      exercises += 1;
      requireMyanmar(exercise.title_mm, `${meta.slug}.exercises[${index}].title_mm`);
      requireMyanmar(exercise.description_mm, `${meta.slug}.exercises[${index}].description_mm`);
    }
    if (!lesson.quiz) errors.push(`${meta.slug}: missing quiz`);
    else {
      quizzes += lesson.quiz.questions?.length ?? 0;
      requireMyanmar(lesson.quiz.title_mm, `${meta.slug}.quiz.title_mm`);
      requireMyanmar(lesson.quiz.explanation_mm, `${meta.slug}.quiz.explanation_mm`);
      for (const [index, question] of (lesson.quiz.questions ?? []).entries()) {
        requireMyanmar(question.prompt_mm, `${meta.slug}.quiz.questions[${index}].prompt_mm`);
        if (!Array.isArray(question.options_mm) || question.options_mm.length !== question.options.length) errors.push(`${meta.slug}.quiz.questions[${index}].options_mm: count mismatch`);
        for (const option of question.options_mm ?? []) requireMyanmar(option, `${meta.slug}.quiz.questions[${index}].options_mm`);
        requireMyanmar(question.explanation_mm, `${meta.slug}.quiz.questions[${index}].explanation_mm`);
      }
    }
    const generated = read(path.join(root, "examples/lesson-examples.json")).lessons?.[meta.id] ?? [];
    const total = (lesson.code_examples?.length ?? 0) + generated.length;
    if (total < 5) errors.push(`${meta.slug}: expected at least five lesson examples, found ${total}`);
    lessonExamples += generated.length;
    for (const [index, example] of generated.entries()) {
      requireMyanmar(example.title?.my, `${meta.slug}.lesson_examples[${index}].title.my`);
      for (const [partIndex, explanation] of (example.explanation ?? []).entries()) requireMyanmar(explanation.my, `${meta.slug}.lesson_examples[${index}].explanation[${partIndex}].my`);
      requireMyanmar(example.practice_task?.my, `${meta.slug}.lesson_examples[${index}].practice_task.my`);
    }
  }
}

for (const [index, example] of read(path.join(root, "examples/course-examples.json")).entries()) {
  courseExamples += 1;
  requireMyanmar(example.title?.my, `course_examples[${index}].title.my`);
  requireMyanmar(example.objective?.my, `course_examples[${index}].objective.my`);
  requireMyanmar(example.description?.my, `course_examples[${index}].description.my`);
  for (const [partIndex, explanation] of (example.explanation ?? []).entries()) requireMyanmar(explanation.my, `course_examples[${index}].explanation[${partIndex}].my`);
}

const syntaxIndex = read(path.join(root, "syntax/index.json"));
for (const [index, item] of (syntaxIndex.items ?? []).entries()) {
  syntaxReferences += 1;
  const record = read(path.join(root, item.content_file));
  requireMyanmar(record.title_mm, `syntax[${index}].title_mm`);
  requireMyanmar(record.description_mm, `syntax[${index}].description_mm`);
  requireMyanmar(record.purpose_mm, `syntax[${index}].purpose_mm`);
  if (record.translation_status !== "available") errors.push(`${record.slug}: translation_status is not available`);
  if (!Array.isArray(record.examples) || record.examples.length < 5) errors.push(`${record.slug}: expected five syntax examples`);
  for (const [exampleIndex, example] of (record.examples ?? []).entries()) {
    syntaxExamples += 1;
    requireMyanmar(example.title_mm, `${record.slug}.examples[${exampleIndex}].title_mm`);
    requireMyanmar(example.description_mm, `${record.slug}.examples[${exampleIndex}].description_mm`);
    requireMyanmar(example.explanation_mm, `${record.slug}.examples[${exampleIndex}].explanation_mm`);
    requireMyanmar(example.expected_output_mm, `${record.slug}.examples[${exampleIndex}].expected_output_mm`);
    requireMyanmar(example.practice_task_mm, `${record.slug}.examples[${exampleIndex}].practice_task_mm`);
  }
}

const curriculumTopics = [
  ["compiler and development environment", /compiler|development environment|toolchain/i],
  ["comments", /comments?/i], ["variables", /variables?/i], ["constants", /const|constants?/i], ["data types", /data types?|integer|floating|character types?/i],
  ["type conversions", /conversion|casting/i], ["input and output", /input|output|printf|scanf/i], ["operators", /operators?|expressions?/i], ["conditional statements", /if and else|conditional|switch/i],
  ["loops", /loops?|for |while |break|continue/i], ["functions", /functions?|recursion/i], ["arrays", /arrays?/i], ["strings", /strings?|null terminator/i], ["pointers", /pointers?|address-of/i],
  ["dynamic memory", /malloc|calloc|realloc|memory management/i], ["structures", /structures?|structs?/i], ["unions", /unions?/i], ["enumerations", /enums?|enumerations?/i], ["file handling", /file handling|file errors|opening and writing files/i],
  ["preprocessor", /preprocessor|include guards|header declarations/i], ["debugging", /debugging|assertions|warnings/i], ["testing", /test cases|testing and documenting/i], ["algorithms", /algorithms?|linear search|selection sort/i], ["secure programming", /secure|safety|safe/i], ["real-world applications", /project|calculator|record management/i],
];
const inventoryText = JSON.stringify({ course, modules }).toLowerCase();
for (const [label, pattern] of curriculumTopics) if (!pattern.test(inventoryText)) missingCurriculumTopics.push(label);

const result = {
  course: "c-programming",
  translation: { modules: modules.length, lessons, lesson_examples: lessonExamples, course_examples: courseExamples, quiz_questions: quizzes, exercises, syntax_references: syntaxReferences, syntax_examples: syntaxExamples, errors: errors.length, complete: errors.length === 0 },
  technical_curriculum_gaps: missingCurriculumTopics,
};
console.log(JSON.stringify(result, null, 2));
if (errors.length) { console.error(errors.slice(0, 80).join("\n")); process.exitCode = 1; }
