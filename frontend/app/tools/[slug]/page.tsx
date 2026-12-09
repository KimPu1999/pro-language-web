import { DeveloperToolPage } from "@/components/developer-tools-hub";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <DeveloperToolPage slug={(await params).slug} />;
}
