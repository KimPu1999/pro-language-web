import { LessonPageContent } from "@/components/lesson-page";

export default async function CourseLessonPage({ params }: { params: Promise<{ slug: string; lessonSlug: string }> }) {
  const { slug, lessonSlug } = await params;
  return <LessonPageContent courseSlug={slug} lessonSlug={lessonSlug}/>;
}
