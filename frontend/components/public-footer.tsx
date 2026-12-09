import Link from "next/link";
import { routes } from "@/lib/routes";

export function PublicFooter() {
  return <footer className="border-t border-line/70 py-8 text-sm text-slate-500"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between lg:px-8"><p className="font-medium text-slate-300">Learn-Coding</p><nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer navigation">{[["Home", routes.home], ["Courses", routes.courses], ["About", routes.about], ["Contact", routes.contact], ["Privacy", routes.privacy], ["Terms", routes.terms]].map(([label, href]) => <Link className="hover:text-white" href={href} key={href}>{label}</Link>)}</nav></div></footer>;
}
