import type { StaticSyntaxReference } from "./types";

// Phase 02 exported lesson records contain reference IDs, but no corresponding
// public syntax-reference records. Keep the loader explicit so a verified
// reference export can be added without restoring a browser API dependency.
export function getSyntaxReferencesForCourse(_courseSlug: string): StaticSyntaxReference[] { return []; }
export function getSyntaxReference(_courseSlug: string, _referenceSlug: string): StaticSyntaxReference | undefined { return undefined; }
export function getAllSyntaxReferenceRoutes() { return [] as Array<{ slug: string; referenceSlug: string }>; }
