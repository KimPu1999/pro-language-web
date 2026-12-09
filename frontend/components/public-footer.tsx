import Image from "next/image";
import Link from "next/link";
import { routes } from "@/lib/routes";

const footerLinks = [["Home", routes.home], ["Courses", routes.courses], ["About", routes.about], ["Contact", routes.contact], ["Privacy", routes.privacy], ["Terms", routes.terms], ["Report an issue", "/support/report-bug"]] as const;

export function PublicFooter() {
  return <footer className="border-t border-line/70 bg-surface-secondary/60"><div className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-4 py-9 sm:px-6 lg:px-8"><div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between"><div className="max-w-sm"><Link href="/" className="inline-flex items-center gap-2 font-semibold text-text transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"><Image src="/branding/tkp.png" alt="Learn-Coding" width={30} height={30} className="h-[30px] w-[30px] object-contain" />Learn-Coding</Link><p className="mt-3 text-sm leading-6 text-paragraph">Learn programming through structured lessons, practical examples, and real-world projects.</p><p className="mt-2 text-xs text-muted">Learn. Practice. Build.</p></div><nav className="flex max-w-xl flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Footer navigation">{footerLinks.map(([label, href]) => <Link className="text-paragraph transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus" href={href} key={href}>{label}</Link>)}</nav></div><div className="border-t border-line/70 pt-5 text-xs text-muted">© {new Date().getFullYear()} Learn-Coding. Built for curious builders.</div></div></footer>;
}
