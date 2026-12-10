# Code execution policy

The lesson, syntax, example, project, and lab viewers are frontend-only. They display source code, copy controls, expected output or behavior, explanations, practice tasks, and local execution instructions. They do not submit source code, create execution sessions, poll jobs, or render an empty remote output panel.

The former generic `POST /api/v1/runner/execute` classroom integration was removed because it depended on a backend worker that is not present in the Vercel deployment and caused the reported 404. Browser-only HTML/CSS/JavaScript demonstrations and deterministic visualizers remain available from lesson Practice tabs. Challenge run/submit is a separate optional workflow and is not used by lesson examples.
