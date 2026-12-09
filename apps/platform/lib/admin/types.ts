export type AdminContentType = "course" | "module" | "lesson" | "syntax-reference" | "exercise" | "quiz" | "project" | "algorithm" | "learning-path" | "challenge" | "page" | "navigation";
export type DraftStatus = "draft" | "in-review" | "ready" | "archived";
export type AdminDraft<T = Record<string, unknown>> = { id: string; contentId: string; contentType: AdminContentType; schemaVersion: 1; revision: number; status: DraftStatus; data: T; baseContentHash?: string; createdAt: string; updatedAt: string };
export type AdminRevision = { id: string; contentId: string; contentType: AdminContentType; revision: number; snapshot: Record<string, unknown>; contentHash: string; changeDescription: string; createdAt: string };
export type ValidationIssue = { severity: "error" | "warning" | "info"; contentType: AdminContentType | "package"; contentId: string; field: string; message: string; suggestion?: string };
export type AdminBackup = { schemaVersion: 1; application: "CodeMaster Academy Admin Studio"; exportedAt: string; drafts: AdminDraft[]; revisions: AdminRevision[]; settings: Record<string, unknown>; validationReports: Array<{ createdAt: string; issues: ValidationIssue[] }> };
