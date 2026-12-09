import { getSearchIndex } from "@/lib/static-content/search";

export const dynamic = "force-static";

export function GET() {
  return Response.json({ version: 1, generatedAt: "2026-12-09", entries: getSearchIndex() }, { headers: { "Cache-Control": "public, max-age=3600, immutable" } });
}
