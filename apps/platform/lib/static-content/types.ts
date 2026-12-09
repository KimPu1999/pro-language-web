export type StaticCategory = { id: string | null; name: string | null; slug: string | null };
export type StaticLanguage = { id: string | null; name: string | null; slug: string | null };
export type StaticCourse = {
  id: string; slug: string; title: string; display_title: string; description?: string;
  short_description: string; category: StaticCategory; language: StaticLanguage;
  technology_name: string; technologies: string[]; level: string; duration_minutes: number;
  thumbnail: string | null; card_logo_url: string | null; card_cover_url: string | null;
  card_image_alt: string; seo_title: string; seo_description: string; published: boolean;
  module_count: number; lesson_count: number; outcomes?: string[]; requirements?: string[]; target_audience?: string;
};
export type StaticModuleLesson = { id: string; slug: string; title: string; description: string; order_index: number; content_file: string; duration_minutes?: number };
export type StaticModule = { id: string; course_id: string; title: string; title_mm: string; description: string; description_mm: string; learning_objectives: string; learning_objectives_mm: string; order_index: number; lessons: StaticModuleLesson[] };
export type StaticCodeExample = { id: string; lesson_id: string; title: string; language: string; filename: string | null; code: string; description: string; position: number };
export type StaticExercise = { id: string; lesson_id: string; slug: string; title: string; description_en: string; description_mm: string | null; difficulty: string; language: string; starter_code: string; tests: Array<{ id: string; input_data: string; expected_output: string; points: number; position: number }> };
export type StaticQuiz = { id: string; title: string; explanation: string; questions: Array<{ id: string; prompt: string; question_type: string; options: unknown[]; position: number; explanation: string }> };
export type StaticLesson = { id: string; course_id: string; course_slug: string; module_id: string; slug: string; title: string; description: string; duration_minutes: number; order_index: number; content_en: string; content_mm: string | null; translation: { english_available: boolean; myanmar_available: boolean; english_length: number; myanmar_length: number }; code_examples: StaticCodeExample[]; exercises: StaticExercise[]; quiz: StaticQuiz | null; syntax_reference_ids: string[]; project_links: Array<{ id: string; project_id: string; position: number }> };
export type StaticCourseIndex = { schema_version: number; visibility: string; courses: StaticCourse[] };
