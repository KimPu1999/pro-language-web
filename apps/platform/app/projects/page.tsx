import { ProjectsLibrary } from "@/components/phase05";
import { getAllProjects } from "@/lib/static-content/projects";
import { pageMetadata } from "@/lib/seo/metadata";
export const metadata = pageMetadata({ title: "Programming Projects", description: "Build practical programming projects connected to the CodeMaster Academy curriculum.", path: "/projects" });
export default function ProjectsPage() { return <ProjectsLibrary projects={getAllProjects()} />; }
