export type DeveloperTool = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: "Formatters" | "Converters" | "Inspectors" | "Builders" | "Generators";
  icon: string;
  keywords: string[];
  offlineAvailable: boolean;
  placeholder: string;
};

export const developerTools: DeveloperTool[] = [
  { id: "tool-json", slug: "json", name: "JSON Formatter", description: "Format, minify, validate, and inspect JSON locally.", category: "Formatters", icon: "{}", keywords: ["json", "beautify", "validator", "tree"], offlineAvailable: true, placeholder: '{"name":"CodeMaster","skills":["TypeScript"]}' },
  { id: "tool-regex", slug: "regex", name: "Regex Tester", description: "Test JavaScript regular expressions with matches, groups, and replacements.", category: "Inspectors", icon: ".*", keywords: ["regex", "regexp", "pattern", "replace"], offlineAvailable: true, placeholder: "Pattern: (?<word>\\w+)" },
  { id: "tool-sql", slug: "sql-builder", name: "SQL Query Builder", description: "Build a safe SELECT query from structured fields and placeholders.", category: "Builders", icon: "SQL", keywords: ["sql", "query", "select", "join"], offlineAvailable: true, placeholder: "Select columns and filters to generate SQL." },
  { id: "tool-api", slug: "api-client", name: "API Request Builder", description: "Compose and inspect a local request without sending data anywhere.", category: "Builders", icon: "API", keywords: ["api", "http", "request", "rest", "json"], offlineAvailable: true, placeholder: "https://example.test/api/items" },
  { id: "tool-diff", slug: "code-diff", name: "Code Diff Viewer", description: "Compare two text versions and see added, removed, and unchanged lines.", category: "Inspectors", icon: "±", keywords: ["diff", "compare", "patch", "merge"], offlineAvailable: true, placeholder: "Paste the original text here." },
  { id: "tool-jwt", slug: "jwt", name: "JWT Decoder", description: "Decode JWT header and payload locally. Signature verification is not implied.", category: "Inspectors", icon: "JWT", keywords: ["jwt", "token", "claims", "decode"], offlineAvailable: true, placeholder: "Paste a JWT here. It will not be sent to a server." },
  { id: "tool-uuid", slug: "uuid", name: "UUID Generator", description: "Generate standards-based UUIDs with the browser Web Crypto API.", category: "Generators", icon: "id", keywords: ["uuid", "guid", "identifier"], offlineAvailable: true, placeholder: "Click Generate to create a UUID." },
  { id: "tool-base64", slug: "base64", name: "Base64 Encoder", description: "Encode and decode UTF-8 text locally.", category: "Converters", icon: "64", keywords: ["base64", "encode", "decode", "binary"], offlineAvailable: true, placeholder: "Text to encode" },
  { id: "tool-url", slug: "url-encoder", name: "URL Encoder", description: "Encode or decode URL components without a network request.", category: "Converters", icon: "%", keywords: ["url", "uri", "encode", "decode"], offlineAvailable: true, placeholder: "https://example.test/search?q=hello world" },
  { id: "tool-color", slug: "colors", name: "Color Tools", description: "Inspect HEX, RGB, HSL values and preview a color swatch.", category: "Generators", icon: "●", keywords: ["color", "hex", "rgb", "hsl", "palette"], offlineAvailable: true, placeholder: "#6366f1" },
  { id: "tool-markdown", slug: "markdown", name: "Markdown Editor", description: "Write Markdown and preview safe, lightweight formatting locally.", category: "Formatters", icon: "M↓", keywords: ["markdown", "md", "preview", "readme"], offlineAvailable: true, placeholder: "# Hello\n\nWrite **Markdown** here." },
  { id: "tool-timestamp", slug: "timestamp", name: "Timestamp Converter", description: "Convert ISO dates and Unix timestamps using the browser clock.", category: "Converters", icon: "◷", keywords: ["timestamp", "unix", "date", "epoch"], offlineAvailable: true, placeholder: "2026-12-09T00:00:00Z" },
  { id: "tool-json-schema", slug: "json-schema", name: "JSON Schema Validator", description: "Run lightweight local checks for required keys and primitive types.", category: "Inspectors", icon: "✓", keywords: ["schema", "json", "validation", "required"], offlineAvailable: true, placeholder: '{"name":"Ada"}' },
  { id: "tool-scaffold", slug: "project-scaffold", name: "Project Scaffold Generator", description: "Create a starter file tree and export it as JSON for your next project.", category: "Generators", icon: "⌘", keywords: ["scaffold", "project", "template", "starter"], offlineAvailable: true, placeholder: "Choose a project template." },
];

export const toolCategories = ["All tools", "Formatters", "Converters", "Inspectors", "Builders", "Generators"] as const;
