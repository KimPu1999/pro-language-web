import { DownloadManager } from "@/components/downloads/download-manager";
import { readPublishedOfflineManifests } from "@/lib/offline/server";
export default function Page() { return <DownloadManager initialManifests={readPublishedOfflineManifests()} />; }
