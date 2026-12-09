import { ProjectsLibrary } from "@/components/phase05";
import { getAllProjects } from "@/lib/static-content/projects";
export default function ProjectsPage() { return <ProjectsLibrary projects={getAllProjects()} />; }
