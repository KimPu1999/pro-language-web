import { notFound } from "next/navigation";
import SectionPage from "@/components/section-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { getAllCourses } from "@/lib/static-content/courses";
import { getAllProjects } from "@/lib/static-content/projects";
import { localPages } from "@/lib/local-platform";

const supportedSections = new Set(["about", "contact", "privacy", "terms", "courses", "projects", "challenges", "careers"]);
const sectionMeta: Record<string, { title: string; description: string; index: boolean }> = { contact: { title: "Contact CodeMaster Academy", description: "Contact CodeMaster Academy with a question about the public learning platform.", index: true }, privacy: { title: "Privacy Policy", description: "Read the published privacy policy for CodeMaster Academy.", index: true }, terms: { title: "Terms of Service", description: "Read the published terms of service for CodeMaster Academy.", index: true }, challenges: { title: "Programming Challenges", description: "Practice programming with published coding challenges.", index: true }, careers: { title: "Developer Career Paths", description: "Explore practical learning paths for software development goals.", index: true }, courses: { title: "Programming Courses", description: "Explore published programming courses.", index: true }, projects: { title: "Programming Projects", description: "Build practical projects connected to the curriculum.", index: true }, about: { title: "About CodeMaster Academy", description: "Learn about the CodeMaster Academy learning platform.", index: true } };
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) { const { section } = await params; const meta = sectionMeta[section]; return meta ? pageMetadata({ ...meta, path: `/${section}` }) : { title: "Page not found", robots: { index: false, follow: false } }; }

export default async function SectionRoute({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!supportedSections.has(section)) notFound();
  const items = section === "courses" ? getAllCourses().map(course => ({ id: course.id, slug: course.slug, title: course.display_title || course.title, description: course.short_description })) : section === "projects" ? getAllProjects().map(project => ({ id: project.id, slug: project.slug, title: project.title, description: project.description })) : [];
  return <SectionPage section={section} items={items} body={localPages[section]?.body} />;
}
