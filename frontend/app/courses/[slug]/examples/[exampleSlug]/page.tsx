import { notFound } from "next/navigation";
import { CourseExamplePage } from "@/components/course-example-page";
import { getStaticCourseDetail, getStaticCourseExamples } from "@/lib/static-course-content";

export default async function CourseExampleDetailPage({ params }: { params: Promise<{ slug: string; exampleSlug: string }> }) {
  const { slug, exampleSlug } = await params;
  const course = getStaticCourseDetail(slug);
  if (!course) notFound();
  const examples = getStaticCourseExamples(slug);
  const example = examples.find(item => item.slug === exampleSlug);
  if (!example) notFound();
  return <CourseExamplePage courseSlug={course.slug} courseTitle={course.title} examples={examples} example={example} />;
}
