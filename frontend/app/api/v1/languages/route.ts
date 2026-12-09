import { NextResponse } from "next/server";
import { getStaticLanguages } from "@/lib/static-course-catalog";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(getStaticLanguages(), {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}
