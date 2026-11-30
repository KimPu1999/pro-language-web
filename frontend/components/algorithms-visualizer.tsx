"use client";

import { useEffect, useMemo, useState } from "react";

type Algorithm = "linear" | "binary" | "bubble" | "selection";
type Trace = { values: number[]; active: number[]; operation: string; variables: string };

function buildTrace(algorithm: Algorithm, source: number[], target: number): Trace[] {
  const trace: Trace[] = [{ values: [...source], active: [], operation: "Initial input", variables: "comparisons = 0" }];
  let comparisons = 0;
  const add = (values: number[], active: number[], operation: string, variables = "") => trace.push({ values: [...values], active, operation, variables: `${variables}${variables ? ", " : ""}comparisons = ${comparisons}` });
  if (algorithm === "linear") {
    for (let i = 0; i < source.length; i += 1) { comparisons += 1; add(source, [i], `compare index ${i} with ${target}`, `i = ${i}`); if (source[i] === target) { add(source, [i], `found ${target} at index ${i}`, `return ${i}`); return trace; } }
    add(source, [], `${target} not found`, "return -1"); return trace;
  }
  if (algorithm === "binary") {
    const values = [...source]; let low = 0; let high = values.length - 1;
    const isSorted = values.every((value, index) => index === 0 || values[index - 1] <= value);
    add(values, [], isSorted ? "sorted input accepted" : "binary search stopped: input is not sorted", `low = ${low}, high = ${high}, precondition = ${isSorted}`);
    if (!isSorted) return trace;
    while (low <= high) { const mid = low + Math.floor((high - low) / 2); comparisons += 1; add(values, [mid], `compare middle index ${mid} with ${target}`, `low = ${low}, high = ${high}, mid = ${mid}`); if (values[mid] === target) { add(values, [mid], `found ${target}`, `return ${mid}`); return trace; } if (values[mid] < target) low = mid + 1; else high = mid - 1; }
    add(values, [], `${target} not found`, "return -1"); return trace;
  }
  const values = [...source];
  if (algorithm === "bubble") { for (let end = values.length - 1; end > 0; end -= 1) for (let i = 0; i < end; i += 1) { comparisons += 1; add(values, [i, i + 1], `compare ${values[i]} and ${values[i + 1]}`, `end = ${end}, i = ${i}`); if (values[i] > values[i + 1]) { [values[i], values[i + 1]] = [values[i + 1], values[i]]; add(values, [i, i + 1], "swap adjacent values", `end = ${end}`); } } }
  if (algorithm === "selection") { for (let start = 0; start < values.length - 1; start += 1) { let best = start; for (let i = start + 1; i < values.length; i += 1) { comparisons += 1; add(values, [best, i], `compare candidate ${values[i]}`, `start = ${start}, best = ${best}`); if (values[i] < values[best]) best = i; } if (best !== start) { [values[start], values[best]] = [values[best], values[start]]; add(values, [start, best], "place minimum at start", `start = ${start}, best = ${best}`); } } }
  add(values, [], "sorted output", `length = ${values.length}`); return trace;
}

export function AlgorithmsVisualizer() {
  const [algorithm, setAlgorithm] = useState<Algorithm>("linear");
  const [input, setInput] = useState("7, 2, 9, 4, 1");
  const [target, setTarget] = useState("4");
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState("650");
  const source = input.split(",").map((value) => Number(value.trim())).filter(Number.isFinite).slice(0, 30);
  const traces = useMemo(() => buildTrace(algorithm, source, Number(target)), [algorithm, source, target]);
  const current = traces[Math.min(cursor, traces.length - 1)] ?? { values: [], active: [], operation: "Enter values", variables: "" };
  const complexity = { linear: "Best O(1), average/worst O(n), space O(1)", binary: "O(log n) time after sorted input, space O(1)", bubble: "Best O(n) with early-stop, worst O(n²), space O(1)", selection: "Best/average/worst O(n²), space O(1)" }[algorithm];
  const pseudocode = { linear: "for each index\n  compare value with target\n  return index if equal", binary: "while low <= high\n  inspect middle\n  discard one half", bubble: "for each unsorted suffix\n  compare adjacent values\n  swap if out of order", selection: "for each start\n  find minimum suffix value\n  swap into start" }[algorithm];

  useEffect(() => { setCursor(0); setPlaying(false); }, [algorithm, input, target]);
  useEffect(() => { if (!playing) return; const timer = window.setInterval(() => setCursor((value) => value < traces.length - 1 ? value + 1 : (setPlaying(false), value)), Number(speed)); return () => window.clearInterval(timer); }, [playing, speed, traces.length]);

  return <main className="mx-auto min-h-screen max-w-6xl bg-[#0B1020] px-4 py-8 text-slate-100 sm:px-6 lg:px-8" aria-labelledby="algorithm-visualizer-title">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-300">Algorithms</p><h1 id="algorithm-visualizer-title" className="mt-2 text-3xl font-bold">Algorithm Visualizer</h1><p className="mt-2 max-w-2xl text-slate-400">The trace is generated by the selected algorithm, so every comparison and mutation corresponds to a real step.</p></div><button type="button" onClick={() => { setCursor(0); setPlaying(false); }} className="rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5">Reset</button></div>
    <section className="mt-8 rounded-2xl border border-white/10 bg-[#131F36] p-5"><div className="grid gap-3 md:grid-cols-4"><label className="text-sm text-slate-300 md:col-span-2">Values<input value={input} onChange={(event) => setInput(event.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#0B1020] px-3 py-2 text-white" aria-describedby="algorithm-input-help" /></label><label className="text-sm text-slate-300">Target<input value={target} onChange={(event) => setTarget(event.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#0B1020] px-3 py-2 text-white" /></label><label className="text-sm text-slate-300">Algorithm<select value={algorithm} onChange={(event) => setAlgorithm(event.target.value as Algorithm)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#0B1020] px-3 py-2 text-white"><option value="linear">Linear search</option><option value="binary">Binary search</option><option value="bubble">Bubble sort</option><option value="selection">Selection sort</option></select></label></div><p id="algorithm-input-help" className="mt-2 text-xs text-slate-500">Use comma-separated finite numbers. Binary search requires the values to already be sorted and stops when that precondition is false.</p></section>
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]"><section className="rounded-2xl border border-white/10 bg-[#131F36] p-5"><div className="flex min-h-48 items-end gap-3 overflow-x-auto rounded-xl border border-white/10 bg-[#0B1020] p-5">{current.values.map((value, index) => <div key={`${cursor}-${index}`} className="min-w-14 text-center"><div className={`rounded-lg border px-3 py-4 text-lg font-semibold ${current.active.includes(index) ? "border-orange-300 bg-orange-500/30 text-white" : "border-white/10 bg-white/[0.04]"}`}>{value}</div><p className="mt-2 text-xs text-slate-500">{index}</p></div>)}</div><p className="mt-4 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-300" aria-live="polite">{current.operation}</p><p className="mt-2 text-xs text-slate-500">{current.variables}</p><div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" disabled={cursor === 0} onClick={() => setCursor((value) => Math.max(0, value - 1))} className="rounded-lg border border-white/10 px-3 py-2 text-sm disabled:opacity-40">Step back</button><button type="button" disabled={cursor >= traces.length - 1} onClick={() => setCursor((value) => Math.min(traces.length - 1, value + 1))} className="rounded-lg border border-white/10 px-3 py-2 text-sm disabled:opacity-40">Step forward</button><button type="button" onClick={() => setPlaying((value) => !value)} className="rounded-lg border border-white/10 px-3 py-2 text-sm">{playing ? "Pause" : "Play"}</button><label className="text-sm text-slate-400">Speed<select value={speed} onChange={(event) => setSpeed(event.target.value)} className="ml-2 rounded-lg border border-white/10 bg-[#0B1020] px-2 py-2 text-white"><option value="1000">Slow</option><option value="650">Normal</option><option value="300">Fast</option></select></label><span className="text-sm text-slate-500">Step {cursor + 1}/{traces.length}</span></div></section><aside className="space-y-5"><div className="rounded-2xl border border-white/10 bg-[#131F36] p-5"><h2 className="font-semibold">Complexity</h2><p className="mt-2 text-sm leading-6 text-slate-400">{complexity}</p></div><div className="rounded-2xl border border-white/10 bg-[#131F36] p-5"><h2 className="font-semibold">Pseudocode</h2><pre className="mt-3 text-xs leading-6 text-slate-400"><code>{pseudocode}</code></pre></div></aside></div>
  </main>;
}
