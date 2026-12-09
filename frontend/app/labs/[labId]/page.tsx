import { VirtualLabDetail } from "@/components/virtual-labs-home";

export default async function Page({ params }: { params: Promise<{ labId: string }> }) {
  const { labId } = await params;
  return <VirtualLabDetail id={labId} />;
}
