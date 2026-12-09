import type { MetadataRoute } from "next";
import { getAllCourseSlugs, getAllCourses } from "@/lib/static-content/courses";
import { getAllPublishedLessonRoutes } from "@/lib/static-content/modules";
import { getAllProjects } from "@/lib/static-content/projects";
import { getAllExercises } from "@/lib/static-content/exercises";
import { getAllQuizzes } from "@/lib/static-content/quizzes";
import { algorithmDefinitions } from "@/lib/learning/algorithms";
import { absoluteUrl, isIndexableDeployment } from "./config";

export function getIndexablePaths() {
  const paths = new Set(["/", "/courses", "/projects", "/exercises", "/quizzes", "/visualizers", "/about", "/contact", "/careers/paths"]);
  for (const slug of getAllCourseSlugs()) paths.add(`/courses/${slug}`);
  for (const route of getAllPublishedLessonRoutes()) paths.add(`/courses/${route.slug}/learn/${route.lessonSlug}`);
  for (const project of getAllProjects()) paths.add(`/projects/${project.slug}`);
  for (const exercise of getAllExercises()) paths.add(`/exercises/${exercise.courseSlug}/${exercise.slug}`);
  for (const quiz of getAllQuizzes()) paths.add(`/quizzes/${quiz.courseSlug}-${quiz.id}`);
  for (const algorithm of algorithmDefinitions) paths.add(`/visualizers/${algorithm.category}/${algorithm.slug}`);
  return [...paths].sort();
}

export function getSitemapEntries(): MetadataRoute.Sitemap {
  if (!isIndexableDeployment()) return [];
  const courses = getAllCourses();
  return getIndexablePaths().map((path) => {
    const courseSlug = path.match(/^\/courses\/([^/]+)$/)?.[1];
    const course = courseSlug ? courses.find((item) => item.slug === courseSlug) : undefined;
    return { url: absoluteUrl(path), ...(course ? { changeFrequency: "monthly" as const, priority: 0.8 } : { changeFrequency: "weekly" as const, priority: path === "/" ? 1 : 0.6 }) };
  });
}
