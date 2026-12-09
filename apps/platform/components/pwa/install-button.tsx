"use client";
import { Download } from "lucide-react";
import { usePwaInstall } from "@/hooks/use-pwa-install";
export function InstallButton() { const { canInstall, installed, install } = usePwaInstall(); if (installed) return <span className="text-xs text-emerald-600">Installed</span>; if (!canInstall) return null; return <button type="button" onClick={() => void install()} className="inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm"><Download size={15} /> Install app</button>; }
