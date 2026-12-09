import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
export const metadata: Metadata = pageMetadata({ title: "About CodeMaster Academy", description: "Learn how CodeMaster Academy combines structured programming courses, practice, and projects for independent learners.", path: "/about" });
export default function AboutLayout({ children }: { children: React.ReactNode }) { return children; }
