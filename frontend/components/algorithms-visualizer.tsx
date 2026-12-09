"use client";

import { useEffect, useMemo, useState } from "react";

type Algorithm = "sequence" | "conditional" | "loop" | "array" | "linear" | "binary" | "bubble" | "selection" | "function";
type Trace = { values: number[]; active: number[]; operation: string; variables: string };
type Complexity = { best: string; average: string; worst: string; space: string };

function buildTrace(algorithm: Algorithm, source: number[], target: number): Trace[] {
  const trace: Trace[] = [{ values: [...source], active: [], operation: "Initial input", variables: "comparisons = 0" }];
  let comparisons = 0;
  const add = (values: number[], active: number[], operation: string, variables = "") => trace.push({ values: [...values], active, operation, variables: `${variables}${variables ? ", " : ""}comparisons = ${comparisons}` });
  if (algorithm === "sequence") { const sum = source.reduce((total, value) => total + value, 0); add(source, source.map((_, index) => index), "sum the input values", `sum = ${sum}`); add(source, [], `output ${sum}`, `return ${sum}`); return trace; }
  if (algorithm === "conditional") { const value = source[0] ?? 0; const result = value > 0 ? "positive" : value < 0 ? "negative" : "zero"; add(source, [0], `check ${value} > 0, then ${value} < 0`, `value = ${value}`); add(source, [], `output ${result}`, `return ${result}`); return trace; }
  if (algorithm === "loop") { let total = 0; for (let i = 0; i < source.length; i += 1) { total += source[i]; add(source, [i], `add values[${i}]`, `i = ${i}, total = ${total}`); } add(source, [], `loop terminated after ${source.length} iterations`, `total = ${total}`); return trace; }
  if (algorithm === "array") { for (let i = 0; i < source.length; i += 1) add(source, [i], `visit array index ${i}`, `index = ${i}, value = ${source[i]}`); add(source, [], "array traversal complete", `length = ${source.length}`); return trace; }
  if (algorithm === "function") { add(source, [], "call average(values)", `arguments = [${source.join(", ")}]`); const average = source.length ? source.reduce((a, b) => a + b, 0) / source.length : 0; add(source, [], `return ${average}`, `local sum / length = ${average}`); return trace; }
  if (algorithm === "linear") { for (let i = 0; i < source.length; i += 1) { comparisons += 1; add(source, [i], `compare index ${i} with ${target}`, `i = ${i}`); if (source[i] === target) { add(source, [i], `found ${target} at index ${i}`, `return ${i}`); return trace; } } add(source, [], `${target} not found`, "return -1"); return trace; }
  if (algorithm === "binary") { const values = [...source]; let low = 0; let high = values.length - 1; const isSorted = values.every((value, index) => index === 0 || values[index - 1] <= value); add(values, [], isSorted ? "sorted input accepted" : "binary search stopped: input is not sorted", `low = ${low}, high = ${high}, precondition = ${isSorted}`); if (!isSorted) return trace; while (low <= high) { const mid = low + Math.floor((high - low) / 2); comparisons += 1; add(values, [mid], `compare middle index ${mid} with ${target}`, `low = ${low}, high = ${high}, mid = ${mid}`); if (values[mid] === target) { add(values, [mid], `found ${target}`, `return ${mid}`); return trace; } if (values[mid] < target) low = mid + 1; else high = mid - 1; } add(values, [], `${target} not found`, "return -1"); return trace; }
  const values = [...source];
  if (algorithm === "bubble") { for (let end = values.length - 1; end > 0; end -= 1) for (let i = 0; i < end; i += 1) { comparisons += 1; add(values, [i, i + 1], `compare ${values[i]} and ${values[i + 1]}`, `end = ${end}, i = ${i}`); if (values[i] > values[i + 1]) { [values[i], values[i + 1]] = [values[i + 1], values[i]]; add(values, [i, i + 1], "swap adjacent values", `end = ${end}`); } } }
  if (algorithm === "selection") { for (let start = 0; start < values.length - 1; start += 1) { let best = start; for (let i = start + 1; i < values.length; i += 1) { comparisons += 1; add(values, [best, i], `compare candidate ${values[i]}`, `start = ${start}, best = ${best}`); if (values[i] < values[best]) best = i; } if (best !== start) { [values[start], values[best]] = [values[best], values[start]]; add(values, [start, best], "place minimum at start", `start = ${start}, best = ${best}`); } } }
  add(values, [], "sorted output", `length = ${values.length}`); return trace;
}

const complexity: Record<Algorithm, Complexity> = {
  sequence: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(1)" },
  conditional: { best: "O(1)", average: "O(1)", worst: "O(1)", space: "O(1)" },
  loop: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(1)" },
  array: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(1)" },
  linear: { best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)" },
  binary: { best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)" },
  bubble: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
  selection: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
  function: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(1)" },
};

const pseudocode: Record<Algorithm, string> = {
  sequence: "sum <- 0\nfor each value\n  sum <- sum + value\noutput sum", conditional: "if value > 0\n  output positive\nelse if value < 0\n  output negative\nelse output zero", loop: "for each index\n  update total\noutput total", array: "for each index\n  visit array[index]", linear: "for each index\n  compare value with target\n  return index if equal", binary: "while low <= high\n  inspect middle\n  discard one half", bubble: "for each unsorted suffix\n  compare adjacent values\n  swap if out of order", selection: "for each start\n  find minimum suffix value\n  swap into start", function: "call average(values)\ncompute local sum\nreturn sum / length",
};

function ComplexityCard({ value }: { value: Complexity }) {
  return <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4"><div className="rounded-lg bg-surface-secondary p-3"><p className="text-xs text-muted">Best</p><p className="mt-1 font-semibold text-text">{value.best}</p></div><div className="rounded-lg bg-surface-secondary p-3"><p className="text-xs text-muted">Average</p><p className="mt-1 font-semibold text-text">{value.average}</p></div><div className="rounded-lg bg-surface-secondary p-3"><p className="text-xs text-muted">Worst</p><p className="mt-1 font-semibold text-text">{value.worst}</p></div><div className="rounded-lg bg-surface-secondary p-3"><p className="text-xs text-muted">Space</p><p className="mt-1 font-semibold text-text">{value.space}</p></div></div>;
}

export function AlgorithmsVisualizer() {
  const [algorithm, setAlgorithm] = useState<Algorithm>("linear");
  const [input, setInput] = useState("7, 2, 9, 4, 1");
  const [target, setTarget] = useState("4");
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState("650");
  const source = input.split(",").map(value => Number(value.trim())).filter(Number.isFinite).slice(0, 30);
  const traces = useMemo(() => buildTrace(algorithm, source, Number(target)), [algorithm, source, target]);
  const current = traces[Math.min(cursor, traces.length - 1)] ?? { values: [], active: [], operation: "Enter values", variables: "" };

  useEffect(() => { setCursor(0); setPlaying(false); }, [algorithm, input, target]);
  useEffect(() => { if (!playing) return; const timer = window.setInterval(() => setCursor(value => value < traces.length - 1 ? value + 1 : (setPlaying(false), value)), Number(speed)); return () => window.clearInterval(timer); }, [playing, speed, traces.length]);

  return <main className="mx-auto w-full min-w-0 max-w-6xl px-0 py-4 text-text sm:px-2 sm:py-8" aria-labelledby="algorithm-visualizer-title">
    <div className="flex min-w-0 flex-wrap items-end justify-between gap-4"><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Algorithms</p><h1 id="algorithm-visualizer-title" className="mt-2 text-2xl font-bold sm:text-3xl">Algorithm Visualizer</h1><p className="mt-2 max-w-2xl text-sm text-muted">The trace is generated by the selected algorithm, so every comparison and mutation corresponds to a real step.</p></div><button type="button" onClick={() => { setCursor(0); setPlaying(false); }} className="rounded-lg border border-line px-3 py-2 text-sm text-paragraph hover:bg-surface-hover">Reset</button></div>
    <section className="mt-6 min-w-0 rounded-2xl border border-line bg-surface p-3 sm:mt-8 sm:p-5"><div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4"><label className="min-w-0 text-sm text-paragraph sm:col-span-2">Values<input value={input} onChange={event => setInput(event.target.value)} className="mt-1 w-full min-w-0 rounded-lg border border-line bg-background px-3 py-2 text-text" aria-describedby="algorithm-input-help" /></label><label className="min-w-0 text-sm text-paragraph">Target<input value={target} onChange={event => setTarget(event.target.value)} className="mt-1 w-full min-w-0 rounded-lg border border-line bg-background px-3 py-2 text-text" /></label><label className="min-w-0 text-sm text-paragraph">Algorithm<select value={algorithm} onChange={event => setAlgorithm(event.target.value as Algorithm)} className="mt-1 w-full min-w-0 rounded-lg border border-line bg-background px-3 py-2 text-text"><option value="sequence">Sequence / sum</option><option value="conditional">Conditional branch</option><option value="loop">Loop execution</option><option value="array">Array traversal</option><option value="function">Function call</option><option value="linear">Linear search</option><option value="binary">Binary search</option><option value="bubble">Bubble sort</option><option value="selection">Selection sort</option></select></label></div><p id="algorithm-input-help" className="mt-2 text-xs text-muted">Use comma-separated finite numbers. Binary search requires sorted values.</p></section>
    <div className="mt-6 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]"><section className="min-w-0 rounded-2xl border border-line bg-surface p-3 sm:p-5"><div className="flex min-h-44 w-full min-w-0 items-end gap-2 overflow-x-auto overscroll-x-contain rounded-xl border border-line bg-background p-3 sm:gap-3 sm:p-5" aria-label="Algorithm array visualization">{current.values.map((value, index) => <div key={`${cursor}-${index}`} className="w-10 min-w-10 shrink-0 text-center sm:w-12 sm:min-w-12 lg:w-14 lg:min-w-14"><div className={`rounded-lg border px-1 py-3 text-base font-semibold sm:px-2 sm:py-4 sm:text-lg ${current.active.includes(index) ? "border-accent bg-surface-active text-text" : "border-line bg-surface-secondary text-text"}`}>{value}</div><p className="mt-2 text-xs text-muted">{index}</p></div>)}</div><p className="mt-4 rounded-lg border border-line bg-surface-secondary p-3 text-sm text-paragraph" aria-live="polite">{current.operation}</p><p className="mt-2 break-words text-xs text-muted">{current.variables}</p><div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3"><button type="button" disabled={cursor === 0} onClick={() => setCursor(value => Math.max(0, value - 1))} className="rounded-lg border border-line px-3 py-2 text-sm text-paragraph disabled:opacity-40">Step back</button><button type="button" disabled={cursor >= traces.length - 1} onClick={() => setCursor(value => Math.min(traces.length - 1, value + 1))} className="rounded-lg border border-line px-3 py-2 text-sm text-paragraph disabled:opacity-40">Step forward</button><button type="button" onClick={() => setPlaying(value => !value)} className="rounded-lg border border-line px-3 py-2 text-sm text-paragraph">{playing ? "Pause" : "Play"}</button><label className="col-span-2 flex items-center justify-between gap-2 text-sm text-muted sm:col-span-1"><span>Speed</span><select value={speed} onChange={event => setSpeed(event.target.value)} className="min-w-0 rounded-lg border border-line bg-background px-2 py-2 text-text"><option value="1000">Slow</option><option value="650">Normal</option><option value="300">Fast</option></select></label><span className="col-span-2 text-sm text-muted sm:col-span-1">Step {cursor + 1}/{traces.length}</span></div></section><aside className="min-w-0 space-y-4"><div className="rounded-2xl border border-line bg-surface p-4 sm:p-5"><h2 className="font-semibold text-text">Complexity</h2><ComplexityCard value={complexity[algorithm]} /></div><div className="rounded-2xl border border-line bg-surface p-4 sm:p-5"><h2 className="font-semibold text-text">Pseudocode</h2><pre className="mt-3 max-w-full overflow-x-auto text-xs leading-6 text-paragraph"><code>{pseudocode[algorithm]}</code></pre></div></aside></div>
  </main>;
}
