import { NextResponse } from "next/server";
import { getStaticCategories } from "@/lib/static-course-catalog";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(getStaticCategories(), {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}
