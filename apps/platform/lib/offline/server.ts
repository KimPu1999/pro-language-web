import fs from "node:fs";
import path from "node:path";
import type { OfflineCourseManifest } from "./types";
export function readPublishedOfflineManifests(): OfflineCourseManifest[] { try { const value = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "offline", "manifest.json"), "utf8")); return Array.isArray(value.courses) ? value.courses as OfflineCourseManifest[] : []; } catch { return []; } }
