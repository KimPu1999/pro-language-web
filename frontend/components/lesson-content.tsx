"use client";

import { useEffect, useState, type ReactNode } from "react";

export type ContentBlock =
  | { kind: "heading"; text: string; level: 2 | 3; section: string }
  | { kind: "paragraph"; text: string; section: string }
  | { kind: "list"; ordered: boolean; items: string[]; section: string }
  | { kind: "code"; language: string; code: string; section: string }
  | { kind: "note"; label: string; text: string; section: string };

const SECTION_HEADINGS = new Set([
  "Introduction",
  "မိတ်ဆက်",
  "Learning objectives",
  "လေ့လာရမည့် ရည်မှန်းချက်များ",
  "Prerequisites",
  "ကြိုတင်လိုအပ်ချက်များ",
  "Detailed theory",
  "Detailed theory and real-world example",
  "အသေးစိတ်သီအိုရီနှင့် လက်တွေ့အခြေအနေ",
  "Detailed theory and syntax",
  "Syntax နှင့် အသုံးပြုပုံ",
  "Visual explanation",
  "Diagram",
  "Key definitions",
  "Technical definitions",
  "Syntax example",
  "Syntax and theory",
  "HTML syntax",
  "CSS syntax",
  "HTML example",
  "CSS example",
  "Code example",
  "Complete example",
  "ပြီးပြည့်စုံသော C နမူနာ",
  "Step-by-step setup",
  "Portable VS Code workspace examples",
  "Troubleshooting",
  "Expected output",
  "မျှော်မှန်းရလဒ်",
  "Browser preview",
  "Line-by-line explanation",
  "လိုင်းလိုက် ရှင်းလင်းချက်",
  "Additional complete example",
  "Explanation",
  "Common mistakes",
  "အဖြစ်များသော အမှားများ",
  "Accessibility guidance",
  "Best practices",
  "အကောင်းဆုံး လုပ်ထုံးလုပ်နည်းများ",
  "Practice exercises",
  "လက်တွေ့လေ့ကျင့်ခန်းများ",
  "Exercises",
  "Myanmar explanation",
  "Summary",
  "အနှစ်ချုပ်",
  "Next lesson",
]);

function headingFor(line: string): string | null {
  if (SECTION_HEADINGS.has(line)) return line;
  if (line.startsWith("Complete C program — ")) return line;
  return null;
}

function noteFor(line: string): { label: string; text: string } | null {
  if (line === "Solution:") return { label: "Solution", text: "" };
  if (line.startsWith("Why it works:")) return { label: "Why it works", text: line.slice("Why it works:".length).trim() };
  return null;
}

/** Split authored lesson markdown into renderable blocks. */
export function parseLessonContent(content: string): ContentBlock[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ContentBlock[] = [];
  let section = "";
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push({ kind: "paragraph", text: paragraph.join("\n").trimEnd(), section });
    paragraph = [];
  };
  const flushList = () => {
    if (!list) return;
    blocks.push({ kind: "list", ordered: list.ordered, items: list.items, section });
    list = null;
  };

  for (let index = 0; index < lines.length; index += 1) {
    const rawLine = lines[index];
    const line = rawLine.trim();

    if (line.startsWith("```")) {
      flushParagraph();
      flushList();
      const language = line.slice(3).trim().split(/\s+/)[0] || "text";
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        codeLines.push(lines[index]);
        index += 1;
      }
      blocks.push({ kind: "code", language, code: codeLines.join("\n"), section });
      continue;
    }

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = headingFor(line);
    if (heading) {
      flushParagraph();
      flushList();
      section = heading;
      blocks.push({ kind: "heading", text: heading, level: 2, section });
      continue;
    }

    const note = noteFor(line);
    if (note) {
      flushParagraph();
      flushList();
      blocks.push({ kind: "note", label: note.label, text: note.text, section });
      continue;
    }

    if (/^-\s+/.test(line)) {
      flushParagraph();
      if (!list || list.ordered) {
        flushList();
        list = { ordered: false, items: [] };
      }
      list.items.push(line.replace(/^-\s+/, ""));
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      flushParagraph();
      if (!list || !list.ordered) {
        flushList();
        list = { ordered: true, items: [] };
      }
      list.items.push(line.replace(/^\d+\.\s+/, ""));
      continue;
    }

    flushList();
    paragraph.push(rawLine.trimEnd());
  }

  flushParagraph();
  flushList();

  // A paragraph directly before a code fence inside "Additional complete example"
  // is the example title, so promote it to a subheading.
  return blocks.map((block, index) => {
    if (
      block.kind === "paragraph" &&
      block.section === "Additional complete example" &&
      blocks[index + 1]?.kind === "code"
    ) {
      return { kind: "heading", text: block.text, level: 3, section: block.section } as ContentBlock;
    }
    return block;
  });
}

const C_KEYWORDS = new Set([
  "auto", "break", "case", "char", "const", "continue", "default", "do", "double", "else",
  "enum", "extern", "float", "for", "goto", "if", "inline", "int", "long", "register",
  "restrict", "return", "short", "signed", "sizeof", "static", "struct", "switch", "typedef",
  "union", "unsigned", "void", "volatile", "while", "_Bool", "_Complex", "_Imaginary",
  "bool", "class", "concept", "constexpr", "catch", "delete", "explicit", "final", "namespace",
  "new", "noexcept", "nullptr", "operator", "override", "private", "protected", "public", "template",
  "this", "throw", "try", "typename", "using", "virtual", "friend", "mutable", "static_assert",
  "string", "vector", "array", "map", "set", "pair", "tuple", "cin", "cout", "cerr", "endl",
]);

const C_TOKEN_PATTERN = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?)\b|\b[A-Za-z_]\w*\b|[^\sA-Za-z0-9_]+|\s+)/g;

/** Small dependency-free C highlighter for lesson theory snippets. */
export function highlightC(code: string): ReactNode[] {
  const tokens = code.match(C_TOKEN_PATTERN) ?? [code];
  return tokens.map((token, index) => {
    let className = "";
    if (token.startsWith("/*") || token.startsWith("//")) className = "text-slate-500 italic";
    else if (token.startsWith("#")) className = "text-fuchsia-300";
    else if (token.startsWith('"')) className = "text-emerald-300";
    else if (token.startsWith("'")) className = "text-amber-300";
    else if (/^\d/.test(token)) className = "text-orange-300";
    else if (/^[A-Za-z_]\w*$/.test(token)) {
      if (C_KEYWORDS.has(token)) className = "text-sky-300";
      else {
        const next = tokens.slice(index + 1).find(part => part.trim());
        if (next?.startsWith("(")) className = "text-accent";
      }
    }
    return className ? <span className={className} key={`${index}-${token.slice(0, 8)}`}>{token}</span> : token;
  });
}

const GENERIC_KEYWORDS: Record<string, Set<string>> = {
  javascript: new Set("const let var function return if else for while class new import from export async await true false null undefined this throw try catch typeof".split(" ")),
  typescript: new Set("const let var function return if else for while class interface type extends implements public private readonly new import from export async await true false null undefined this".split(" ")),
  python: new Set("def return if elif else for while in import from as class try except with lambda True False None and or not yield".split(" ")),
  html: new Set("html head body main section div p h1 h2 h3 button form input label script style".split(" ")),
  css: new Set("display position color background margin padding border width height grid flex font-size".split(" ")),
  sql: new Set("select from where insert into update delete create alter table join inner left right on as and or not null order by group having limit".split(" ")),
  java: new Set("public private protected class static void int double boolean return if else for while new try catch throws import package true false null".split(" ")),
  php: new Set("function return if else foreach as while class public private protected echo true false null".split(" ")),
  csharp: new Set("public private protected class static void int double bool string return if else for foreach while new try catch true false null".split(" ")),
};
const GENERIC_TOKEN_PATTERN = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:\d+(?:\.\d+)?)\b|\b[A-Za-z_$][\w$-]*\b|[^\sA-Za-z0-9_$-]+|\s+)/g;

function highlightCode(code: string, language: string): ReactNode[] {
  const normalized = language.toLowerCase();
  if (["c", "cpp", "c++", "objective-c"].includes(normalized)) return highlightC(code);
  const keywords = GENERIC_KEYWORDS[normalized] ?? new Set<string>();
  const tokens = code.match(GENERIC_TOKEN_PATTERN) ?? [code];
  return tokens.map((token, index) => {
    let className = "";
    if (token.startsWith("//") || token.startsWith("#") || token.startsWith("/*") || token.startsWith("<!--")) className = "text-slate-500 italic";
    else if (/^["'`]/.test(token)) className = "text-emerald-300";
    else if (/^\d/.test(token)) className = "text-orange-300";
    else if (keywords.has(token)) className = "text-sky-300";
    else if (normalized === "html" && /^<|^>/.test(token)) className = "text-fuchsia-300";
    return className ? <span className={className} key={`${index}-${token.slice(0, 8)}`}>{token}</span> : token;
  });
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  document.body.removeChild(area);
}

function InlineText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return <>{parts.map((part, index) => part.length > 2 && part.startsWith("`") && part.endsWith("`")
    ? <code className="rounded bg-surface-secondary px-1.5 py-0.5 font-mono text-[0.9em] text-accent" key={index}>{part.slice(1, -1)}</code>
    : part)}</>;
}

export function CodeBlock({ language, code, output, label: explicitLabel, filename, showLineNumbers = false }: { language: string; code: string; output: boolean; label?: string; filename?: string | null; showLineNumbers?: boolean }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const label = explicitLabel ?? (output ? "Expected output" : language.toLowerCase() === "c" ? "C" : language.toUpperCase());
  const lines = code.split("\n");
  return (
    <div data-code-block className="mt-4 min-w-0 w-full max-w-full overflow-hidden rounded-2xl border border-line bg-code">
      <div className="flex min-w-0 items-center justify-between gap-3 border-b border-line px-4 py-2.5 text-xs">
        <span className="flex min-w-0 flex-1 items-center gap-2 font-mono text-muted"><span className="min-w-0 truncate">{filename ?? label}</span>{filename && <span className="shrink-0 rounded bg-surface-secondary px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-accent">{label}</span>}</span>
        <button
          type="button"
          onClick={() => { copyText(code).then(() => setCopied(true)).catch(() => setCopied(false)); }}
          className="shrink-0 rounded-md px-2 py-1 font-medium text-accent transition-colors hover:bg-surface-hover hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          aria-label={copied ? "Code copied" : "Copy code"}
        >
          {copied ? "Copied" : "Copy code"}
        </button>
      </div>
      <pre className={`min-w-0 w-full max-w-full overflow-x-auto overscroll-x-contain p-5 text-sm leading-7 [touch-action:pan-x] ${output ? "text-success" : "text-text"}`}>
        <code className="block w-max min-w-full font-mono">{showLineNumbers ? lines.map((line, index) => <span className="block" key={`${index}-${line.slice(0, 8)}`}><span className="mr-5 inline-block w-5 select-none text-right text-xs text-muted/60" aria-hidden="true">{index + 1}</span>{output ? line : highlightCode(line, language)}{index < lines.length - 1 ? "\n" : ""}</span>) : output ? code : highlightCode(code, language)}</code>
      </pre>
    </div>
  );
}

export function CodeSample({ code, language = "c", output = false, label, filename, showLineNumbers = true }: { code: string; language?: string; output?: boolean; label?: string; filename?: string | null; showLineNumbers?: boolean }) {
  return <CodeBlock code={code} language={language} output={output} label={label} filename={filename} showLineNumbers={showLineNumbers} />;
}


export function LessonContent({ content, className = "", excludeSections = [], includeSections, hideSolutions = false }: { content: string; className?: string; excludeSections?: string[]; includeSections?: string[]; hideSolutions?: boolean }) {
  // Render every authored block. The same renderer is used for English and
  // Burmese, so filtering a section by its English heading can silently remove
  // valid Burmese lesson content.
  const excluded = new Set(excludeSections);
  const included = includeSections ? new Set(includeSections) : null;
  const blocks = parseLessonContent(content).filter(block => !excluded.has(block.section) && (!included || included.has(block.section)));
  const renderBlock = (block: ContentBlock, index: number) => {
    if (block.kind === "heading") {
      const id = block.text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `lesson-section-${index}`;
      return block.level === 3 ? (
        <h3 className="mt-7 scroll-mt-28 text-lg font-semibold text-accent" key={index} id={id}>{block.text}</h3>
      ) : (
        <h2 className="mt-10 scroll-mt-28 border-b border-line pb-2 text-2xl font-bold text-text first:mt-0" key={index} id={id}>{block.text}</h2>
      );
    }
    if (block.kind === "code") {
      return <CodeBlock key={index} language={block.language} code={block.code} output={block.language.toLowerCase() === "text"} showLineNumbers />;
    }
    if (block.kind === "note") {
      return (
        <div className="mt-3 rounded-lg border-l-2 border-info bg-info-surface px-4 py-3 text-sm leading-7" key={index}>
          <span className="font-semibold text-info">{block.label}{block.text ? ":" : ""}</span>
          {block.text && <span className="ml-1 whitespace-pre-line text-paragraph"><InlineText text={block.text} /></span>}
        </div>
      );
    }
    if (block.kind === "list") {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className={`mt-4 space-y-2 pl-6 ${block.ordered ? "list-decimal" : "list-disc"}`} key={index}>
          {block.items.map((item, itemIndex) => (
            <li className="whitespace-pre-line leading-7" key={itemIndex}><InlineText text={item} /></li>
          ))}
        </List>
      );
    }
    if (block.section === "Visual explanation") {
      return (
        <pre className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface-secondary p-5 font-mono text-xs leading-6 text-paragraph sm:text-sm" key={index}>
          {block.text}
        </pre>
      );
    }
    return <p className="mt-4 whitespace-pre-line leading-8" key={index}><InlineText text={block.text} /></p>;
  };
  return (
    <div className={`lesson-content min-w-0 w-full max-w-full break-words font-sans text-paragraph ${className}`}>
      {hideSolutions ? (() => {
        const groups: { solution: boolean; blocks: ContentBlock[] }[] = [];
        let current: { solution: boolean; blocks: ContentBlock[] } = { solution: false, blocks: [] };
        blocks.forEach(block => {
          if (block.kind === "note" && block.label === "Solution") {
            if (current.blocks.length) groups.push(current);
            current = { solution: true, blocks: [block] };
          } else if (current.solution && block.kind === "heading" && block.level === 2) {
            groups.push(current);
            current = { solution: false, blocks: [block] };
          } else current.blocks.push(block);
        });
        if (current.blocks.length) groups.push(current);
        return groups.map((group, groupIndex) => group.solution
          ? <details className="mt-5 rounded-xl border border-line bg-surface-secondary p-4" key={`solution-${groupIndex}`}><summary className="cursor-pointer font-semibold text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">Show solution</summary><div className="mt-3">{group.blocks.slice(1).map((block, index) => renderBlock(block, index))}</div></details>
          : group.blocks.map((block, index) => renderBlock(block, groupIndex * 1000 + index)));
      })() : blocks.map(renderBlock)}
    </div>
  );
}
