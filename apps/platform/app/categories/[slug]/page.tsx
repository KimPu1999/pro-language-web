import { CategoryDetail } from "@/components/category-discovery";
import { getAllCourses } from "@/lib/static-content/courses";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CategoryDetail slug={slug} courses={getAllCourses()} />;
}
