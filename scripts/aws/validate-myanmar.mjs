import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../apps/platform/content/courses/aws");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const course = read(path.join(root, "course.json"));
const modulesData = read(path.join(root, "modules.json"));
const lessonExamples = read(path.join(root, "examples/lesson-examples.json")).lessons;
const courseExamples = read(path.join(root, "examples/course-examples.json"));
const syntaxIndex = read(path.join(root, "syntax/index.json"));
const errors = [];
const warn = [];
const required = (value, label) => { if (typeof value !== "string" || value.trim().length < 20) errors.push(`${label}: missing or too short`); };
const hasMyanmar = value => typeof value === "string" && /[\u1000-\u109F]/u.test(value);
const checkMyanmar = (value, label, minimum = 20) => { required(value, label); if (typeof value === "string" && value.length < minimum) errors.push(`${label}: below ${minimum} characters`); if (!hasMyanmar(value)) errors.push(`${label}: no Myanmar Unicode content`); };

checkMyanmar(course.title_mm, "course.title_mm", 10);
checkMyanmar(course.description_mm, "course.description_mm", 120);
checkMyanmar(course.short_description_mm, "course.short_description_mm", 40);
checkMyanmar(course.target_audience_mm, "course.target_audience_mm", 40);
if (!Array.isArray(course.requirements_mm) || course.requirements_mm.length < 2) errors.push("course.requirements_mm: incomplete");
if (!Array.isArray(course.outcomes_mm) || course.outcomes_mm.length < 3) errors.push("course.outcomes_mm: incomplete");

const allLessons = [];
for (const module of modulesData.modules) {
  checkMyanmar(module.title_mm, `module ${module.id}.title_mm`, 12);
  checkMyanmar(module.description_mm, `module ${module.id}.description_mm`, 80);
  checkMyanmar(module.learning_objectives_mm, `module ${module.id}.learning_objectives_mm`, 80);
  for (const meta of module.lessons ?? []) {
    const file = path.join(root, meta.content_file);
    if (!fs.existsSync(file)) { errors.push(`${meta.slug}: missing content file`); continue; }
    const lesson = read(file); allLessons.push(lesson);
    checkMyanmar(lesson.title_mm, `${lesson.slug}.title_mm`, 12);
    checkMyanmar(lesson.description_mm, `${lesson.slug}.description_mm`, 40);
    checkMyanmar(lesson.content_mm, `${lesson.slug}.content_mm`, 1000);
    if (!lesson.translation?.myanmar_complete) errors.push(`${lesson.slug}: translation.myanmar_complete is false`);
    for (const [index, example] of (lesson.code_examples ?? []).entries()) {
      checkMyanmar(example.title_mm, `${lesson.slug}.code_examples[${index}].title_mm`, 8);
      checkMyanmar(example.description_mm, `${lesson.slug}.code_examples[${index}].description_mm`, 20);
    }
    const examples = lessonExamples[lesson.id] ?? lessonExamples[lesson.slug] ?? [];
    if (examples.length < 5) errors.push(`${lesson.slug}: has ${examples.length} lesson examples; minimum is 5`);
    for (const [index, example] of examples.entries()) {
      checkMyanmar(example.title_mm, `${lesson.slug}.examples[${index}].title_mm`, 8);
      checkMyanmar(example.description_mm, `${lesson.slug}.examples[${index}].description_mm`, 20);
      checkMyanmar(example.objective_mm, `${lesson.slug}.examples[${index}].objective_mm`, 20);
      checkMyanmar(example.practice_task_mm, `${lesson.slug}.examples[${index}].practice_task_mm`, 20);
    }
    if (!Array.isArray(lesson.exercises) || lesson.exercises.length < 3) errors.push(`${lesson.slug}: exercises incomplete`);
    for (const [index, exercise] of (lesson.exercises ?? []).entries()) {
      checkMyanmar(exercise.title_mm, `${lesson.slug}.exercises[${index}].title_mm`, 8);
      checkMyanmar(exercise.description_mm, `${lesson.slug}.exercises[${index}].description_mm`, 20);
    }
    if (!lesson.quiz) errors.push(`${lesson.slug}: missing quiz`);
    if (lesson.quiz) {
      checkMyanmar(lesson.quiz.title_mm, `${lesson.slug}.quiz.title_mm`, 12);
      checkMyanmar(lesson.quiz.explanation_mm, `${lesson.slug}.quiz.explanation_mm`, 20);
      for (const [index, question] of (lesson.quiz.questions ?? []).entries()) {
        checkMyanmar(question.prompt_mm, `${lesson.slug}.quiz.questions[${index}].prompt_mm`, 12);
        if (!Array.isArray(question.options_mm) || question.options_mm.length !== question.options.length) errors.push(`${lesson.slug}.quiz.questions[${index}]: options_mm mismatch`);
        checkMyanmar(question.explanation_mm, `${lesson.slug}.quiz.questions[${index}].explanation_mm`, 12);
      }
    }
  }
}

for (const [index, example] of courseExamples.entries()) {
  for (const field of ["title_mm", "objective_mm", "description_mm", "expected_behavior_mm", "practice_task_mm"]) checkMyanmar(example[field], `course_examples[${index}].${field}`, 20);
  if (!example.explanation_mm?.length || example.explanation_mm.some(item => !hasMyanmar(item))) errors.push(`course_examples[${index}].explanation_mm: incomplete`);
}

for (const item of syntaxIndex.items) {
  const record = read(path.join(root, item.content_file));
  for (const field of ["title_mm", "description_mm", "when_to_use_mm", "important_notes_mm", "purpose_mm", "parameters_mm", "return_value_mm", "common_mistakes_mm", "best_practices_mm", "practice_exercises_mm"]) checkMyanmar(record[field], `${item.slug}.${field}`, 20);
  if (record.translation_status !== "available") errors.push(`${item.slug}: translation_status is not available`);
  if (!Array.isArray(record.examples) || record.examples.length < 5) errors.push(`${item.slug}: syntax examples below 5`);
  for (const [index, example] of (record.examples ?? []).entries()) for (const field of ["title_mm", "description_mm", "explanation_mm", "expected_output_mm", "expected_behavior_mm", "common_mistakes_mm", "verification_steps_mm", "practice_task_mm"]) checkMyanmar(example[field], `${item.slug}.examples[${index}].${field}`, 15);
}

const englishCorpus = JSON.stringify({ course, modulesData, allLessons }).toLowerCase();
const topicChecks = [
  ["cloud foundations", "cloud computing"], ["regions", "availability zones"], ["iam", "least privilege"], ["organizations", "service control policy"], ["ec2", "amazon ec2"], ["load balancing", "load balancing"], ["s3", "amazon s3"], ["ebs", "ebs"], ["vpc", "amazon vpc"], ["route 53", "route 53"], ["cloudfront", "cloudfront"], ["rds", "amazon rds"], ["aurora", "aurora"], ["dynamodb", "dynamodb"], ["lambda", "lambda"], ["api gateway", "api gateway"], ["event driven", "event-driven"], ["ecs", "ecs"], ["eks", "eks"], ["cloudformation", "cloudformation"], ["ci/cd", "ci/cd"], ["cloudwatch", "cloudwatch"], ["cloudtrail", "cloudtrail"], ["secrets", "secrets"], ["backup", "backup"], ["well architected", "well-architected"], ["cost optimization", "cost optimization"],
];
const technicalCurriculumGaps = topicChecks.filter(([, needle]) => !englishCorpus.includes(needle)).map(([label]) => label);
if (technicalCurriculumGaps.length) warn.push(...technicalCurriculumGaps.map(item => `curriculum topic not found in English export: ${item}`));
if (modulesData.modules.length !== 40 || allLessons.length !== 163) warn.push(`inventory changed: ${modulesData.modules.length} modules / ${allLessons.length} lessons`);

const result = {
  course: course.slug,
  translation: { modules: modulesData.modules.length, lessons: allLessons.length, lesson_examples: Object.values(lessonExamples).reduce((total, list) => total + list.length, 0), course_examples: courseExamples.length, quiz_questions: allLessons.reduce((total, lesson) => total + (lesson.quiz?.questions?.length ?? 0), 0), exercises: allLessons.reduce((total, lesson) => total + (lesson.exercises?.length ?? 0), 0), syntax_references: syntaxIndex.items.length, syntax_examples: syntaxIndex.items.reduce((total, item) => total + read(path.join(root, item.content_file)).examples.length, 0), errors: errors.length, warnings: warn.length, complete: errors.length === 0 },
  technical_curriculum_gaps: technicalCurriculumGaps,
  errors,
  warnings: warn,
};
console.log(JSON.stringify(result, null, 2));
if (errors.length) process.exitCode = 1;
