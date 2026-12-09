import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { BreadcrumbItem } from "@/lib/seo/structured-data";

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted"><ol className="flex flex-wrap items-center gap-2"><li><Link href="/" className="hover:text-foreground">Home</Link></li>{items.map((item, index) => <li key={`${item.name}-${index}`} className="flex items-center gap-2"><ChevronRight size={15} aria-hidden="true" />{item.href && index < items.length - 1 ? <Link href={item.href} className="hover:text-foreground">{item.name}</Link> : <span aria-current={index === items.length - 1 ? "page" : undefined} className="truncate text-foreground">{item.name}</span>}</li>)}</ol></nav>;
}
