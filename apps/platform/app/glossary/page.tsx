import { GlossaryPage } from "@/components/resource-hubs";
import { getAllCourses } from "@/lib/static-content/courses";
export const metadata = { title: "Curriculum Glossary" };
export default function Page() { return <GlossaryPage courses={getAllCourses()} />; }
