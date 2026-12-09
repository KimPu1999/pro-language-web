"use client";

import { FormEvent, useState } from "react";

export default function Login() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  function submit(event: FormEvent) { event.preventDefault(); const profile = { full_name: name.trim() || "Local learner", email: email.trim(), role: "local learner" }; localStorage.setItem("codemaster-local-profile", JSON.stringify(profile)); setMessage("Local learner profile saved. No password or online account was created."); window.setTimeout(() => { window.location.href = "/dashboard"; }, 500); }
  return <main className="grid min-h-[75vh] place-items-center px-6"><form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-line bg-surface p-8"><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Browser-only workspace</p><h1 className="mt-3 text-2xl font-bold">Create a local learner profile</h1><p className="mt-3 text-sm leading-6 text-muted">This frontend-only build does not provide secure online authentication. Your profile is stored only in this browser.</p><label className="mt-7 block text-sm">Name<input value={name} onChange={event => setName(event.target.value)} className="mt-2 w-full rounded-lg border border-line bg-ink px-3 py-3" /></label><label className="mt-4 block text-sm">Email (optional)<input value={email} onChange={event => setEmail(event.target.value)} type="email" className="mt-2 w-full rounded-lg border border-line bg-ink px-3 py-3" /></label><button className="mt-6 w-full rounded-lg bg-primary px-4 py-3 font-semibold text-white">Continue locally</button>{message && <p role="status" className="mt-4 text-sm text-emerald-600 dark:text-emerald-300">{message}</p>}</form></main>;
}
