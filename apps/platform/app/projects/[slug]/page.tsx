import { notFound } from "next/navigation";
import { ProjectWorkspace } from "@/components/phase05";
import { getProject } from "@/lib/static-content/projects";
import { pageMetadata } from "@/lib/seo/metadata";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const project = getProject(slug); return project ? pageMetadata({ title: project.title, description: project.description, path: `/projects/${slug}`, type: "article" }) : { title: "Project not found", robots: { index: false, follow: false } }; }
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const project = getProject(slug); if (!project) notFound(); return <ProjectWorkspace project={project} />; }
