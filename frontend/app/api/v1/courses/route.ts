import { NextResponse } from "next/server";
import { getStaticCoursePage } from "@/lib/static-course-catalog";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return NextResponse.json(getStaticCoursePage(new URL(request.url).searchParams), {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}
