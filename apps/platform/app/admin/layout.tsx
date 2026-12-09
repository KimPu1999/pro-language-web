import type { ReactNode } from "react";
import { AdminLayout } from "@/components/admin-studio";
export default function AdminRootLayout({ children }: { children: ReactNode }) { return <AdminLayout>{children}</AdminLayout>; }
