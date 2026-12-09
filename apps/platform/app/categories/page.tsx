import { CategoriesOverview } from "@/components/category-discovery";
import { getAllCourses } from "@/lib/static-content/courses";

export const metadata = { title: "Categories" };
export default function CategoriesPage() { return <CategoriesOverview courses={getAllCourses()} />; }
