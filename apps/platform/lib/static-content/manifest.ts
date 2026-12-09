import fs from "node:fs";
import path from "node:path";

const contentRoot = path.join(process.cwd(), "content");

export function readStaticJson<T>(relativePath: string): T {
  const fullPath = path.join(contentRoot, relativePath);
  if (!fullPath.startsWith(contentRoot + path.sep)) throw new Error(`Unsafe static content path: ${relativePath}`);
  return JSON.parse(fs.readFileSync(fullPath, "utf8")) as T;
}
