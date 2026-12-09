# Lesson learning experience implementation

Implemented the professional lesson reader on `/courses/[courseSlug]/learn/[lessonSlug]` while preserving the static course export, stable IDs/slugs, existing lesson bodies, code examples, notes, progress APIs, bookmarks, locale handling, and theme/typography providers.

The reader now has content-backed Learn, Syntax, Examples, Practice, and Quiz tabs. Tabs are only added when the lesson has the corresponding authored/API content. Project is intentionally not rendered because the existing `Lesson` model has no lesson-linked project record; no unrelated project promotion was invented.

Practice runtimes are lazy-loaded when the Practice tab is opened. Existing HTML, CSS, JavaScript, Python, Java, advanced Java, jQuery, Bootstrap, TypeScript, PHP, C#, Dart, data-analysis, data-structure, algorithm, AWS, CI/CD, and cybersecurity tools remain the source of interactive behavior.

The reader also adds a compact reading-settings popover, “On this page” navigation for long lessons, keyboard-friendly tabs, reusable copyable code blocks with filenames/line numbers, hidden-by-default authored solutions, mark-complete/mark-incomplete, and quiz retry support.
