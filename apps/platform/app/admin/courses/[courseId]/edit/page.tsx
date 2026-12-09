import { AdminCourseEditor } from "@/components/admin-studio";
import { getCourseBySlug } from "@/lib/static-content/courses";
export default async function Page({ params }: { params: Promise<{ courseId: string }> }) { const { courseId } = await params; return <AdminCourseEditor initialCourse={getCourseBySlug(courseId)} />; }
