"use client";
import { useEffect, useState } from "react";
import { getPublishedOfflineManifest } from "@/lib/offline/manifest";
import type { OfflineCourseManifest } from "@/lib/offline/types";
import { DownloadButton } from "./download-button";
export function CourseDownloadAction({ courseSlug, title }: { courseSlug: string; title: string }) { const [manifest, setManifest] = useState<OfflineCourseManifest | null>(null); useEffect(() => { void getPublishedOfflineManifest(courseSlug).then(setManifest); }, [courseSlug]); return manifest ? <DownloadButton manifest={manifest} title={title} /> : null; }
