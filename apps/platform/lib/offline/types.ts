import type { StaticCourse, StaticLesson, StaticModule } from "@/lib/static-content/types";

export type OfflineAsset = { id: string; url: string; type: string; bytes: number; contentHash?: string; required: boolean };
export type OfflineCourseManifest = { schemaVersion: 1; courseId: string; courseSlug: string; contentVersion: string; generatedAt: string; requiredAppVersion?: string; languages: string[]; moduleIds: string[]; lessonIds: string[]; assets: OfflineAsset[]; totalBytes: number; packageUrl: string; packageHash?: string };
export type OfflineCoursePackage = { manifest: OfflineCourseManifest; course: StaticCourse; modules: StaticModule[]; lessons: StaticLesson[] };
export type DownloadStatus = "not-downloaded" | "queued" | "downloading" | "paused" | "interrupted" | "verifying" | "available" | "update-available" | "failed";
export type DownloadJob = { id: string; courseId: string; courseSlug: string; title: string; status: DownloadStatus; progress: number; downloadedBytes: number; totalBytes: number; downloadedFiles: number; totalFiles: number; contentVersion?: string; error?: string; updatedAt: string };
export type OfflineSettings = { schemaVersion: 1; wifiOnly: boolean; includeMedia: boolean; includeRuntimes: boolean; languages: string[]; lastUpdateCheck?: string };
export type RecoveryReport = { checkedAt: string; database: string; validPackages: number; invalidPackages: number; interruptedJobs: number; orphanedRecords: number; messages: string[] };
export const OFFLINE_SCHEMA_VERSION = 1 as const;
