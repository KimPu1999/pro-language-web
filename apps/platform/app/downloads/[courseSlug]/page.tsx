import { OfflineReader } from "@/components/offline/offline-reader";
export default async function Page({ params }: { params: Promise<{ courseSlug: string }> }) { return <OfflineReader courseSlug={(await params).courseSlug} />; }
