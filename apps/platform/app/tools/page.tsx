import { ToolsCatalog } from "@/components/tools-catalog";
import { pageMetadata } from "@/lib/seo/metadata";
export const metadata = pageMetadata({ title: "Developer Tools", description: "Lightweight browser tools for common programming and developer workflows.", path: "/tools" });

export default function ToolsPage() {
  return <ToolsCatalog />;
}
