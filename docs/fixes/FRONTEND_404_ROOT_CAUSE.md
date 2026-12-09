# Frontend 404 root cause

The active frontend is `apps/platform`, not the retained legacy `frontend` tree. The unexpected 404s were caused by public/legacy navigation aliases that had no App Router page (`/interview`, `/roadmaps`, `/playground`, `/portfolio`, `/resume`, `/goals`) and by missing catalog hubs (`/skills`, `/glossary`, `/community`). `/admin/curriculum` was also referenced by the intended Admin route set but had no page.

The dynamic course and lesson routes were not the root cause: Next.js 15 async `params`, `generateStaticParams`, stable slugs, and relationship checks are valid. Existing `notFound()` behavior remains for invalid course, lesson, exercise, project, quiz, and visualizer records.

The route audit also found repeated full-export scans in exercise, quiz, and project loaders. Added in-process caches so dynamic route checks do not reread thousands of lesson files for every request.
