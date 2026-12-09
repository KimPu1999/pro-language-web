import { OfflineLessonReader } from "@/components/offline/offline-reader";
export default async function Page({ params }: { params: Promise<{ courseSlug: string; lessonSlug: string }> }) { const value = await params; return <OfflineLessonReader courseSlug={value.courseSlug} lessonSlug={value.lessonSlug} />; }
