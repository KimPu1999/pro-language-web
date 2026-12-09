"use client";
import { RefreshCw } from "lucide-react";
import { useServiceWorker } from "@/hooks/use-service-worker";
export function UpdateNotification() { const { state, updateNow } = useServiceWorker(); if (state !== "update-available") return null; return <div role="status" className="fixed bottom-4 right-4 z-[90] max-w-sm rounded-2xl border border-line bg-surface p-4 shadow-xl"><p className="text-sm font-medium">A new app version is ready.</p><p className="mt-1 text-xs leading-5 text-muted">Update when you are not editing an exercise or quiz.</p><button type="button" onClick={updateNow} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white"><RefreshCw size={15} /> Update now</button></div>; }
