import { LessonPageContent } from "@/components/lesson-page";

export default async function LessonPage({ params }: { params: Promise<{ courseSlug: string; lessonSlug: string }> }) {
  const { courseSlug, lessonSlug } = await params;
  return <LessonPageContent courseSlug={courseSlug} lessonSlug={lessonSlug}/>;
}
