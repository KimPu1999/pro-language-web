import Link from "next/link";
import { AlgorithmLab } from "@/components/phase05";
import { algorithmDefinitions } from "@/lib/learning/algorithms";
import { pageMetadata } from "@/lib/seo/metadata";
export const metadata = pageMetadata({ title: "Algorithm Visualizers", description: "Explore interactive, keyboard-accessible visual explanations for sorting and searching algorithms.", path: "/visualizers" });
export default function VisualizersPage() { return <><AlgorithmLab /><section className="mx-auto max-w-6xl px-6 pb-14"><h2 className="text-2xl font-semibold">Algorithm catalog</h2><div className="mt-4 flex flex-wrap gap-2">{algorithmDefinitions.map((item) => <Link key={item.slug} href={`/visualizers/${item.category}/${item.slug}`} className="rounded-xl border border-line px-3 py-2 text-sm text-primary">{item.title}</Link>)}</div></section></>; }
