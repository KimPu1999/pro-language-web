import { AdminPage } from "@/components/admin-studio";
import { CurriculumCoverage } from "@/components/curriculum-coverage";
import { getCurriculumCoverage } from "@/lib/admin/coverage";

export default function Page() {
  return <AdminPage eyebrow="Quality" title="Curriculum coverage" description="Read-only coverage calculated from the static course export and the Phase 12 approved curriculum manifest."><CurriculumCoverage report={getCurriculumCoverage()} /></AdminPage>;
}
