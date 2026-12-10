"use client";

import { useState } from "react";
import type { ProjectSourceFile } from "@/components/project-source-viewer";

export function ProjectCodeWorkspace({ files }: { files: ProjectSourceFile[] }) {
  const [activeId, setActiveId] = useState(files[0]?.id ?? "");
  const [copied, setCopied] = useState(false);
  const active = files.find(file => file.id === activeId) ?? files[0];

  const copy = async () => {
    if (!active) return;
    await navigator.clipboard?.writeText(active.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  if (!files.length) return <p className="rounded-xl bg-ink/60 p-5 text-sm text-slate-400">No starter files are published for this project yet.</p>;
  return <section className="overflow-hidden rounded-2xl border border-line bg-surface" aria-label="Project code workspace">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
      <div><p className="font-semibold text-white">Project code workspace</p><p className="text-xs text-slate-500">{active?.language} · {active?.path}</p></div>
      <button type="button" onClick={copy} className="rounded-lg border border-line px-3 py-2 text-xs text-slate-300 hover:border-line-active">{copied ? "Copied" : "Copy code"}</button>
    </div>
    <div className="flex min-w-0 overflow-x-auto border-b border-line">
      {files.map(file => <button type="button" key={file.id} onClick={() => { setActiveId(file.id); setCopied(false); }} className={`whitespace-nowrap px-4 py-2 text-xs ${file.id === active?.id ? "border-b-2 border-line-active text-white" : "text-slate-500 hover:text-slate-200"}`}>{file.path}</button>)}
    </div>
    <pre className="max-h-[420px] overflow-auto bg-[#080d1b] p-5 text-sm leading-7 text-accent-active"><code>{active?.code}</code></pre>
    {active?.expectedOutput && <div className="border-t border-line bg-ink p-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Expected behavior</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">{active.expectedOutput}</p></div>}
    <div className="border-t border-line bg-ink p-4 text-sm leading-6 text-slate-400"><p className="font-semibold text-slate-200">Run locally</p><p className="mt-1">Copy the starter file into your own disposable project, use the documented toolchain, and compare your local result with the published expectations. The Academy does not execute project source code.</p></div>
  </section>;
}
