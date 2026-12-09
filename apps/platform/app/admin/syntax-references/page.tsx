import { AdminResourcePage } from "@/components/admin-studio";
import { getAdminInventory } from "@/lib/admin/inventory";
export default function Page() { const inventory = getAdminInventory(); return <AdminResourcePage title="Syntax references" description="Counts lesson-declared reference IDs. Standalone editable reference records are still a Phase 12 gap." count={inventory.syntaxReferences} type="syntax-reference" />; }
