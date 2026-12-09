import { getAllCourses } from "@/lib/static-content/courses";
import { getAllProjects } from "@/lib/static-content/projects";
import { getAllPublishedLessonRoutes, getCourseModules } from "@/lib/static-content/modules";
import { getAllExercises } from "@/lib/static-content/exercises";

export const localBranding = {
  website_name: "CodeMaster Academy",
  tagline: "Learn to code. Build your future.",
  logo_url: "/branding/tkp.png",
};

export const localPages: Record<string, { title: string; description: string; body: string }> = {
  about: {
    title: "About CodeMaster Academy",
    description: "Practical programming education from fundamentals to professional projects.",
    body: "CodeMaster Academy is a frontend-only learning platform. Published courses are bundled with the application, while progress, notes, bookmarks, and drafts stay in your browser.",
  },
  privacy: {
    title: "Privacy Policy",
    description: "How this browser-first learning platform handles your information.",
    body: "## Local-first data\nLearning progress, notes, bookmarks, settings, and Admin Studio drafts are stored locally in this browser. They are not sent to a platform API.\n\n## Export and deletion\nUse Settings → Data to export or delete learner data. Admin Studio has a separate backup and restore flow.\n\n## No secure account claim\nThis frontend-only build does not provide online authentication or password storage.",
  },
  terms: {
    title: "Terms of Service",
    description: "Terms for using the CodeMaster Academy learning materials.",
    body: "## Educational use\nUse the exercises and examples for learning and local practice. Verify code before using it in production.\n\n## Browser storage\nThis application relies on browser storage for local workspaces. Export important data regularly because browser storage can be cleared or evicted.\n\n## Availability\nOffline and browser features vary by device and browser.",
  },
};

export function getLocalHomepage() {
  const courses = getAllCourses();
  const projects = getAllProjects();
  const modules = courses.reduce((sum, course) => sum + getCourseModules(course.slug).length, 0);
  return {
    featuredCourses: courses.slice(0, 6),
    projects: projects.slice(0, 6),
    stats: { courses: courses.length, modules, lessons: getAllPublishedLessonRoutes().length, exercises: getAllExercises().length, projects: projects.length },
  };
}
