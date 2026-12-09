import { readFile } from "node:fs/promises";
import path from "node:path";
export const runtime = "nodejs";
export async function GET() { const data = await readFile(path.join(process.cwd(), "public", "offline", "manifest.json")); return new Response(data, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600", "Content-Type": "application/json; charset=utf-8" } }); }
