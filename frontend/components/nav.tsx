"use client";
import Image from "next/image";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { routes } from "@/lib/routes";
import { LanguageSwitcher } from "./language-switcher";
import { useI18n } from "@/lib/i18n";

const links = [["home", routes.home], ["courses", routes.courses], ["about", routes.about], ["contact", routes.contact]] as const;
function isActive(pathname: string, href: string) { return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`); }
export function Nav() {
  const pathname = usePathname(); const { t } = useI18n(); const [open, setOpen] = useState(false); const menuRef = useRef<HTMLElement>(null);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { if (!open) return; const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); }; document.addEventListener("keydown", close); menuRef.current?.querySelector<HTMLElement>("a")?.focus(); return () => document.removeEventListener("keydown", close); }, [open]);
  const linkClass = (href: string) => `rounded-md px-2.5 py-1.5 text-sm transition ${isActive(pathname, href) ? "text-white" : "text-slate-400 hover:text-white"}`;
  return <header className="site-nav fixed inset-x-0 top-0 z-50 border-b border-line/70 bg-ink/90 backdrop-blur-xl"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8"><Link href="/" className="flex shrink-0 items-center gap-2 font-semibold text-white" aria-label="Learn-Coding home"><Image src="/branding/tkp.png" alt="Learn-Coding" width={32} height={32} className="h-8 w-8 object-contain" priority /><span className="hidden sm:inline">Learn-Coding</span></Link><nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">{links.map(([key, href]) => <Link key={href} href={href} aria-current={isActive(pathname, href) ? "page" : undefined} className={linkClass(href)}>{t(key)}</Link>)}</nav><div className="ml-auto flex items-center gap-1"><Link href="/courses" aria-label={t("search")} className="rounded-md p-2 text-slate-400 hover:bg-surface hover:text-white"><Search size={17}/></Link><LanguageSwitcher /><button type="button" onClick={() => setOpen(value => !value)} className="rounded-md p-2 text-slate-300 hover:bg-surface md:hidden" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Close navigation" : "Open navigation"}>{open ? <X size={19}/> : <Menu size={19}/>}</button></div></div>{open && <nav ref={menuRef} id="mobile-navigation" className="border-t border-line bg-ink px-5 pb-4 md:hidden" aria-label="Mobile navigation">{links.map(([key, href]) => <Link key={href} href={href} className={`${linkClass(href)} my-1 block py-2.5`}>{t(key)}</Link>)}<Link href="/courses" className={`${linkClass("/courses")} my-1 block py-2.5`}>{t("search")}</Link></nav>}</header>;
}
