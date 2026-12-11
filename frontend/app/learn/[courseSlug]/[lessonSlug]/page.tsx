import { redirect } from "next/navigation";

export default async function LessonPage({ params }: { params: Promise<{ courseSlug: string; lessonSlug: string }> }) {
  const { courseSlug, lessonSlug } = await params;
  redirect(`/courses/${courseSlug}/learn/${lessonSlug}`);
}
