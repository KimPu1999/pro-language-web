import { AdminDashboard } from "@/components/admin-studio";
import { getAdminInventory } from "@/lib/admin/inventory";
export default function Page() { return <AdminDashboard inventory={getAdminInventory()} />; }
