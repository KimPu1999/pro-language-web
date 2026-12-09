"use client";
import Link from "next/link";
import { DownloadButton } from "@/components/downloads/download-button";
import type { OfflineCourseManifest } from "@/lib/offline/types";
export function OfflineCourseCard({ manifest }: { manifest: OfflineCourseManifest }) { return <article className="rounded-2xl border border-line bg-surface p-5"><p className="text-xs uppercase tracking-wider text-primary">Downloaded course</p><h2 className="mt-2 font-semibold">{manifest.courseSlug}</h2><p className="mt-2 text-sm text-muted">{manifest.lessonIds.length} lessons · {Math.round(manifest.totalBytes / 1024)} KB</p><div className="mt-4 flex flex-wrap gap-2"><Link href={`/downloads/${manifest.courseSlug}`} className="rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white">Continue offline</Link><DownloadButton manifest={manifest} title={manifest.courseSlug} /></div></article>; }
