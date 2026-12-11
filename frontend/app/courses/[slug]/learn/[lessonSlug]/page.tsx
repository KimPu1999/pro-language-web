import { LessonPageContent } from "@/components/lesson-page";
import { getAllStaticLessonParams } from "@/lib/static-course-content";

export function generateStaticParams() { return getAllStaticLessonParams(); }
export const dynamicParams = false;

export default async function CourseLessonPage({ params }: { params: Promise<{ slug: string; lessonSlug: string }> }) {
  const { slug, lessonSlug } = await params;
  return <LessonPageContent courseSlug={slug} lessonSlug={lessonSlug}/>;
}
