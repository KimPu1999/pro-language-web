import {
  Binary,
  BookOpen,
  Boxes,
  Braces,
  Bug,
  ClipboardCheck,
  Code2,
  Database,
  FileCode,
  FlaskConical,
  FolderCode,
  GitBranch,
  Layers3,
  ListChecks,
  Network,
  Rocket,
  ShieldCheck,
  Terminal,
  type LucideIcon,
} from "lucide-react";

function normalized(value: string) { return value.toLowerCase().replace(/[&/]/g, " ").replace(/[^a-z0-9\s]/g, " "); }

export function ModuleIcon({ title, size = 20, compact = false }: { title: string; size?: number; compact?: boolean }) {
  const value = normalized(title);
  let Icon: LucideIcon = BookOpen;
  if (/variable|data type|syntax|brace/.test(value)) Icon = Braces;
  else if (/operator|expression/.test(value)) Icon = Binary;
  else if (/control flow|condition|loop|branch/.test(value)) Icon = GitBranch;
  else if (/function|method|code/.test(value)) Icon = Code2;
  else if (/array|collection|list|structure/.test(value)) Icon = Layers3;
  else if (/object|class|oop|inherit/.test(value)) Icon = Boxes;
  else if (/database|sql|storage|query/.test(value)) Icon = Database;
  else if (/api|network|http|web/.test(value)) Icon = Network;
  else if (/debug|error|troubleshoot/.test(value)) Icon = Bug;
  else if (/test|quality|spec/.test(value)) Icon = FlaskConical;
  else if (/security|secure|auth|privacy/.test(value)) Icon = ShieldCheck;
  else if (/project|build|capstone/.test(value)) Icon = FolderCode;
  else if (/exercise|practice|workshop/.test(value)) Icon = ClipboardCheck;
  else if (/quiz|assessment/.test(value)) Icon = ListChecks;
  else if (/terminal|command|shell|linux/.test(value)) Icon = Terminal;
  else if (/deploy|release|cloud|devops/.test(value)) Icon = Rocket;
  else if (/file|module|lesson/.test(value)) Icon = FileCode;
  return compact ? <Icon size={size} strokeWidth={1.8} aria-hidden="true" /> : <span className="curriculum-icon-shell" aria-hidden="true"><Icon size={size} strokeWidth={1.8} /></span>;
}

export function LessonIcon({ title, completed = false, size = 17 }: { title: string; completed?: boolean; size?: number }) {
  const value = normalized(title);
  const Icon: LucideIcon = completed ? ListChecks : /quiz|assessment/.test(value) ? ListChecks : /practice|exercise/.test(value) ? ClipboardCheck : /syntax|code|example/.test(value) ? FileCode : BookOpen;
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}
