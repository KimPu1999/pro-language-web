# Frontend-only verification

The new `/exercises`, `/practice`, `/quizzes`, `/projects`, `/visualizers`, `/dashboard`, `/bookmarks`, `/notes`, and `/settings` routes load from static content or browser-local state. Their source files do not call `/api/v1`.

Legacy backend-dependent features remain in unrelated areas such as contact, careers, site CMS, certificates, and authentication. They were not deleted because the brief requires preserving backend source until migration verification is complete.
