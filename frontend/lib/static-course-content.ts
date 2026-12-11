import fs from "node:fs";
import path from "node:path";
import catalog from "../content/courses/index.json";
import type { CourseDetail, CourseLearning, Lesson, LessonQuiz, Module, ProgrammingExample, SyntaxReference } from "./types";

const contentRoot = path.resolve(process.cwd(), "content/courses");
type CatalogCourse = (typeof catalog.courses)[number] & { title_mm?: string; description_mm?: string; short_description_mm?: string; outcomes?: string[]; outcomes_mm?: string[]; requirements?: string[]; requirements_mm?: string[] };
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function courseRecord(slug: string): CatalogCourse | null {
  return (catalog.courses as CatalogCourse[]).find(course => course.published && course.slug === slug) ?? null;
}

function publishedCourseSlugs(): string[] {
  return (catalog.courses as CatalogCourse[]).filter(course => course.published).map(course => course.slug);
}

export function getAllStaticCourseParams(): Array<{ slug: string }> {
  return publishedCourseSlugs().map(slug => ({ slug }));
}

export function getAllStaticModuleParams(): Array<{ slug: string; moduleSlug: string }> {
  return publishedCourseSlugs().flatMap(slug => {
    const source = readJson<{ modules: Array<Record<string, any>> }>(path.join(contentRoot, slug, "modules.json"));
    return source.modules.map(module => ({ slug, moduleSlug: module.slug ?? slugify(module.title) }));
  });
}

export function getAllStaticLessonParams(): Array<{ slug: string; lessonSlug: string }> {
  return publishedCourseSlugs().flatMap(slug => {
    const source = readJson<{ modules: Array<{ lessons?: Array<Record<string, any>> }> }>(path.join(contentRoot, slug, "modules.json"));
    return source.modules.flatMap(module => (module.lessons ?? []).map(lesson => ({ slug, lessonSlug: lesson.slug })));
  });
}

export function getAllStaticExampleParams(): Array<{ slug: string; exampleSlug: string }> {
  return publishedCourseSlugs().flatMap(slug => {
    const file = path.join(contentRoot, slug, "examples", "course-examples.json");
    if (!fs.existsSync(file)) return [];
    return readJson<Array<{ slug: string }>>(file).map(example => ({ slug, exampleSlug: example.slug }));
  });
}

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

function toProgrammingExample(record: Record<string, any>): ProgrammingExample {
  return {
    id: record.id,
    slug: record.slug,
    course_id: record.course_id,
    course_slug: record.course_slug,
    module_id: record.module_id,
    lesson_id: record.lesson_id,
    lesson_slug: record.lesson_slug,
    scope: record.scope,
    order: record.order,
    level: record.level,
    title: record.title,
    objective: record.objective,
    description: record.description,
    language: record.language,
    filename: record.filename ?? null,
    source_code: record.source_code ?? null,
    syntax: record.syntax,
    expected_output: record.expected_output ?? null,
    expected_behavior: record.expected_behavior ?? null,
    explanation: record.explanation ?? [],
    key_concepts: record.key_concepts ?? [],
    common_mistakes: record.common_mistakes ?? [],
    best_practices: record.best_practices ?? [],
    practice_task: record.practice_task,
    solution: record.solution ?? null,
    execution_mode: record.execution_mode,
    verification_status: record.verification_status,
    source_provenance: record.source_provenance,
  };
}

function authoredProgrammingExamples(record: Record<string, any>): ProgrammingExample[] {
  return (record.code_examples ?? []).map((example: Record<string, any>, index: number) => toProgrammingExample({
    id: example.id,
    slug: `${record.slug}-authored-${index + 1}`,
    course_id: record.course_id,
    course_slug: record.course_slug,
    module_id: record.module_id,
    lesson_id: record.id,
    lesson_slug: record.slug,
    scope: "lesson",
    order: index + 1,
    level: "beginner",
    title: { en: example.title, my: example.title_mm },
    objective: { en: `Read and reason about ${example.title}.`, my: `ဤ ${example.title_mm ?? example.title} နမူနာကို ဖတ်ပြီး အကြောင်းပြချက်ကို လိုက်လံစဉ်းစားပါ။` },
    description: { en: example.description ?? "", my: example.description_mm ?? example.description ?? "" },
    language: example.language,
    filename: example.filename ?? null,
    source_code: example.code,
    expected_behavior: example.description ? { en: example.description, my: example.description_mm ?? example.description } : null,
    explanation: example.description ? [{ en: example.description, my: example.description_mm ?? example.description }] : [{ en: `This authored example demonstrates ${record.title}.`, my: `${record.title_mm ?? record.title} ကို ပြသသော authored နမူနာဖြစ်သည်။` }],
    key_concepts: [{ en: record.title, my: record.title_mm ?? record.title }],
    common_mistakes: [],
    best_practices: [],
    practice_task: { en: `Change one input in ${example.title} and compare the result.`, my: `${example.title_mm ?? example.title} ထဲမှ input တစ်ခုကို ပြောင်းပြီး ရလဒ်ကို နှိုင်းယှဉ်ပါ။` },
    solution: null,
    execution_mode: ["html", "css", "javascript"].includes(String(example.language).toLowerCase()) ? "browser" : "manual",
    verification_status: "unverified",
    source_provenance: "authored",
  }));
}

function toLesson(record: Record<string, any>, examples?: ProgrammingExample[]): Lesson {
  return {
    id: record.id,
    title: record.title,
    title_mm: record.title_mm ?? record.title_my,
    slug: record.slug,
    description_mm: record.description_mm ?? record.description_my,
    content_en: record.content_en ?? "",
    content_mm: record.content_mm ?? null,
    order_index: record.order_index ?? 1,
    duration_minutes: record.duration_minutes ?? 30,
    translation_status: record.translation?.myanmar_complete ? "available" : record.translation?.myanmar_available ? "partial" : "missing",
    translation_available: Boolean(record.translation?.myanmar_available),
    syntax_reference_ids: record.syntax_reference_ids ?? [],
    code_examples: (record.code_examples ?? []).map((example: Record<string, any>) => ({
      id: example.id,
      title: example.title,
      title_mm: example.title_mm,
      language: example.language,
      code: example.code,
      filename: example.filename ?? null,
      description: example.description ?? "",
      description_mm: example.description_mm,
    })),
    exercises: record.exercises ?? [],
    quiz: record.quiz ? {
      id: record.quiz.id,
      lesson_id: record.id,
      title: record.quiz.title ?? `${record.title} knowledge check`,
      title_mm: record.quiz.title_mm,
      explanation: record.quiz.explanation ?? "",
      explanation_mm: record.quiz.explanation_mm,
      questions: (record.quiz.questions ?? []).map((question: Record<string, any>) => ({
        id: question.id,
        prompt: question.prompt,
        prompt_mm: question.prompt_mm,
        question_type: question.question_type,
        options: question.options ?? [],
        options_mm: question.options_mm,
        position: question.position,
        explanation: question.explanation,
        explanation_mm: question.explanation_mm,
      })),
      latest_attempt: null,
    } satisfies LessonQuiz : null,
    programming_examples: [...authoredProgrammingExamples(record), ...(examples ?? [])],
  };
}

function toSyntaxReference(record: Record<string, any>): SyntaxReference {
  return {
    ...record,
    examples: (record.examples ?? []).map((example: Record<string, any>) => ({ ...example })),
  } as SyntaxReference;
}

export function getStaticSyntaxCatalog(slug: string): SyntaxReference[] {
  const course = courseRecord(slug);
  if (!course) return [];
  const file = path.join(contentRoot, slug, "syntax", "index.json");
  if (!fs.existsSync(file)) return [];
  const index = readJson<{ items: Array<{ content_file: string }> }>(file);
  return index.items.map(item => {
    const record = readJson<Record<string, any>>(path.join(contentRoot, slug, item.content_file));
    return toSyntaxReference(record);
  });
}

export function getStaticSyntaxIndex(slug: string): SyntaxReference[] {
  const course = courseRecord(slug);
  if (!course) return [];
  const file = path.join(contentRoot, slug, "syntax", "index.json");
  if (!fs.existsSync(file)) return [];
  const index = readJson<{ items: Array<Record<string, any>> }>(file);
  return index.items.map(item => ({ ...item, examples: [] })) as unknown as SyntaxReference[];
}

export function getStaticSyntaxReference(courseSlug: string, referenceSlug: string): SyntaxReference | null {
  return getStaticSyntaxCatalog(courseSlug).find(item => item.slug === referenceSlug || item.id === referenceSlug) ?? null;
}

export function getStaticLessonSyntaxReferences(courseSlug: string, lesson: Lesson): SyntaxReference[] {
  const catalogItems = getStaticSyntaxCatalog(courseSlug);
  const ids = new Set(lesson.syntax_reference_ids ?? []);
  const explicit = catalogItems.filter(item => ids.has(item.id));
  if (explicit.length) return explicit;
  if (!catalogItems.length) return [];

  // Some published lessons contain authored syntax sections but predate the
  // exported reference IDs. Keep those lessons useful by selecting the most
  // relevant static records from the same course instead of showing a dead end.
  const words = `${lesson.title} ${lesson.slug}`.toLowerCase().split(/[^a-z0-9]+/).filter(word => word.length > 2);
  const ranked = catalogItems.map((item, index) => {
    const haystack = `${item.title} ${item.description} ${item.category}`.toLowerCase();
    const score = words.reduce((total, word) => total + (haystack.includes(word) ? 1 : 0), 0);
    return { item, score, index };
  }).sort((a, b) => b.score - a.score || a.index - b.index);
  return ranked.slice(0, ranked[0].score > 0 ? 2 : 1).map(entry => entry.item);
}

export function getAllStaticSyntaxRoutes(): Array<{ slug: string; syntaxSlug: string }> {
  return (catalog.courses as CatalogCourse[]).filter(course => course.published).flatMap(course => getStaticSyntaxCatalog(course.slug).map(item => ({ slug: course.slug, syntaxSlug: item.slug })));
}

export function getAllStaticSyntaxReferenceParams(): Array<{ slug: string; referenceSlug: string }> {
  return publishedCourseSlugs().flatMap(slug => getStaticSyntaxCatalog(slug).map(item => ({ slug, referenceSlug: item.slug })));
}

function baseCourse(course: CatalogCourse) {
  return {
    id: course.id,
    title: course.title,
    title_mm: course.title_mm,
    display_title: course.display_title || undefined,
    slug: course.slug,
    description: course.short_description,
    description_mm: course.description_mm,
    short_description: course.short_description,
    short_description_mm: course.short_description_mm,
    card_short_description: course.short_description,
    technology_name: course.technology_name || course.language.name,
    card_logo_url: course.card_logo_url,
    card_cover_url: course.card_cover_url,
    card_image_alt: course.card_image_alt,
    show_rating: false,
    rating_average: null,
    rating_count: 0,
    level: course.level,
    status: "published",
    category: course.category,
    duration_minutes: course.duration_minutes,
    language: { ...course.language, color: "" },
    outcomes: course.outcomes ?? [],
    outcomes_mm: course.outcomes_mm ?? [],
    requirements: course.requirements ?? [],
    requirements_mm: course.requirements_mm ?? [],
    module_count: course.module_count,
    lesson_count: course.lesson_count,
  };
}

export function getStaticCourseDetail(slug: string): CourseDetail | null {
  const course = courseRecord(slug);
  if (!course) return null;
  const courseDir = path.join(contentRoot, slug);
  const source = readJson<{ modules: Array<Record<string, any>> }>(path.join(courseDir, "modules.json"));
  const lessonExamplesFile = path.join(courseDir, "examples", "lesson-examples.json");
  const lessonExamples = fs.existsSync(lessonExamplesFile)
    ? readJson<{ lessons: Record<string, Record<string, any>[]> }>(lessonExamplesFile).lessons
    : {};
  const modules: Module[] = source.modules.map(module => ({
    id: module.id,
    slug: module.slug ?? slugify(module.title),
    title: module.title,
    title_mm: module.title_mm ?? module.title_my ?? "",
    order_index: module.order_index,
    description: module.description ?? "",
    description_mm: module.description_mm ?? "",
    learning_objectives: module.learning_objectives ?? "",
    learning_objectives_mm: module.learning_objectives_mm ?? "",
    lessons: (module.lessons ?? []).map((meta: Record<string, any>) => {
      const record = readJson<Record<string, any>>(path.join(courseDir, meta.content_file));
      const examples = (lessonExamples[record.id] ?? lessonExamples[record.slug])?.map(toProgrammingExample);
      return toLesson(record, examples);
    }),
  }));
  return { ...baseCourse(course), modules };
}

export function getStaticCourseExamples(slug: string): ProgrammingExample[] {
  const course = courseRecord(slug);
  if (!course) return [];
  const file = path.join(contentRoot, slug, "examples", "course-examples.json");
  if (!fs.existsSync(file)) return [];
  return readJson<Record<string, any>[]>(file).map(toProgrammingExample);
}

export function getStaticCourseLearning(slug: string): CourseLearning | null {
  const detail = getStaticCourseDetail(slug);
  if (!detail) return null;
  return {
    ...detail,
    modules: detail.modules.map(module => ({
      id: module.id,
      slug: module.slug,
      title: module.title,
      title_mm: module.title_mm,
      order_index: module.order_index,
      description: module.description,
      description_mm: module.description_mm,
      learning_objectives: module.learning_objectives,
      learning_objectives_mm: module.learning_objectives_mm,
      lessons: module.lessons.map(lesson => ({ id: lesson.id, title: lesson.title, title_mm: lesson.title_mm, slug: lesson.slug, order_index: lesson.order_index, duration_minutes: lesson.duration_minutes ?? 30 })),
    })),
  };
}

export function getStaticLesson(courseSlug: string, lessonSlug: string): { course: CourseLearning; lesson: Lesson } | null {
  const detail = getStaticCourseDetail(courseSlug);
  if (!detail) return null;
  const lesson = detail.modules.flatMap(module => module.lessons).find(item => item.slug === lessonSlug);
  if (!lesson) return null;
  const course = getStaticCourseLearning(courseSlug);
  return course ? { course, lesson } : null;
}
