import { notFound } from "next/navigation";
import { ProjectWorkspace } from "@/components/phase05";
import { getProject } from "@/lib/static-content/projects";
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const project = getProject(slug); if (!project) notFound(); return <ProjectWorkspace project={project} />; }
