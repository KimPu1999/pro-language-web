export type WorkspaceFile = { id: string; name: string; content: string; language: string };
export type Workspace = { id: string; name: string; language: string; files: WorkspaceFile[]; activeFileId: string; createdAt: string; updatedAt: string; pinned: boolean };
export type Phase11Record = { reviewedQuestions: string[]; difficultQuestions: string[]; completedChallenges: string[]; completedGoals: string[]; workspacesCreated: number; xp: number; xpEvents: { id: string; reason: string; amount: number; createdAt: string }[]; activities: { id: string; type: string; createdAt: string }[] };
const RECORD_KEY = "codemaster-phase11-record-v1";
const WORKSPACES_KEY = "codemaster-phase11-workspaces-v1";
const emptyRecord = (): Phase11Record => ({ reviewedQuestions: [], difficultQuestions: [], completedChallenges: [], completedGoals: [], workspacesCreated: 0, xp: 0, xpEvents: [], activities: [] });
function readJson<T>(key: string, fallback: T): T { if (typeof window === "undefined") return fallback; try { const value = JSON.parse(localStorage.getItem(key) || "null"); return value ?? fallback; } catch { return fallback; } }
function writeJson(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Quota errors are surfaced by the caller's next reload-safe state. */ } }
export function readPhase11Record() { return readJson<Phase11Record>(RECORD_KEY, emptyRecord()); }
export function writePhase11Record(record: Phase11Record) { writeJson(RECORD_KEY, record); }
export function readPhase11Value<T>(key: string, fallback: T) { return readJson<T>(key, fallback); }
export function writePhase11Value(key: string, value: unknown) { writeJson(key, value); }
export function listPhase11Workspaces() { return readJson<Workspace[]>(WORKSPACES_KEY, []); }
export function writePhase11Workspaces(workspaces: Workspace[]) { writeJson(WORKSPACES_KEY, workspaces); }
export function addXp(record: Phase11Record, eventId: string, reason: string, amount: number): Phase11Record { if (record.xpEvents.some((event) => event.id === eventId)) return record; const event = { id: eventId, reason, amount, createdAt: new Date().toISOString() }; return { ...record, xp: record.xp + amount, xpEvents: [...record.xpEvents, event], activities: [...record.activities, { id: `activity:${eventId}`, type: reason, createdAt: event.createdAt }] }; }
export function safeDownload(filename: string, value: unknown, type = "application/json") { const blob = new Blob([typeof value === "string" ? value : JSON.stringify(value, null, 2)], { type }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url); }
export function escapeHtml(value: string) { return value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character] ?? character)); }
