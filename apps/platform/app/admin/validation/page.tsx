import { AdminValidationPage } from "@/components/admin-studio";
import { getAllCourses } from "@/lib/static-content/courses";
export default function Page() { return <AdminValidationPage courses={getAllCourses()} />; }
