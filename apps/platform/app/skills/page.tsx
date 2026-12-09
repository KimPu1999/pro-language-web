import { SkillsPage } from "@/components/resource-hubs";
import { getAllCourses } from "@/lib/static-content/courses";
export const metadata = { title: "Skills Library" };
export default function Page() { return <SkillsPage courses={getAllCourses()} />; }
