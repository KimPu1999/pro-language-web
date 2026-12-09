import fs from "node:fs";
import path from "node:path";
import type { StaticSyntaxReference } from "./types";

const root = path.resolve(process.cwd(), "content/courses");
function read<T>(file: string): T { return JSON.parse(fs.readFileSync(file, "utf8")) as T; }
function index(courseSlug: string) {
  const file = path.join(root, courseSlug, "syntax", "index.json");
  return fs.existsSync(file) ? read<{ items: Array<{ content_file: string }> }>(file).items : [];
}
export function getSyntaxReferencesForCourse(courseSlug: string): StaticSyntaxReference[] {
  return index(courseSlug).map(item => read<StaticSyntaxReference>(path.join(root, courseSlug, item.content_file)));
}
export function getSyntaxReference(courseSlug: string, referenceSlug: string): StaticSyntaxReference | undefined {
  return getSyntaxReferencesForCourse(courseSlug).find(item => item.slug === referenceSlug || item.id === referenceSlug);
}
export function getAllSyntaxReferenceRoutes() {
  if (!fs.existsSync(path.join(root, "index.json"))) return [];
  const catalog = read<{ courses: Array<{ slug: string; published: boolean }> }>(path.join(root, "index.json"));
  return catalog.courses.filter(course => course.published).flatMap(course => getSyntaxReferencesForCourse(course.slug).map(item => ({ slug: course.slug, referenceSlug: item.slug })));
}
