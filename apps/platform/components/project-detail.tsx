"use client";

import Link from "next/link";
import { ArrowLeft, FolderCode } from "lucide-react";

export default function ProjectDetail({ slug }: { slug: string }) { return <section className="mx-auto max-w-4xl px-6 py-16"><div className="rounded-2xl border border-line bg-surface p-8"><FolderCode className="text-primary" size={32} /><h1 className="mt-5 text-3xl font-bold">Project workspace</h1><p className="mt-3 text-muted">This project route is served from the bundled curriculum. The requested project ({slug}) is not available in the legacy API-backed detail view.</p><Link className="mt-6 inline-flex items-center gap-2 text-primary" href="/projects"><ArrowLeft size={16} /> Back to projects</Link></div></section>; }
