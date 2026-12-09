export function isStaticAssetPath(value: string | null | undefined): value is string {
  return Boolean(value && value.startsWith("/course-assets/") && !value.includes(".."));
}
