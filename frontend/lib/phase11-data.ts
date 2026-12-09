export type PlaygroundLanguage = {
  id: string;
  name: string;
  extensions: string[];
  mode: string;
  execution: "sandbox-preview" | "manual";
  offline: boolean;
  limitations: string;
};

export const playgroundLanguages: PlaygroundLanguage[] = [
  { id: "html", name: "HTML", extensions: [".html"], mode: "html", execution: "sandbox-preview", offline: true, limitations: "Rendered in a sandboxed iframe; no application storage or network access." },
  { id: "css", name: "CSS", extensions: [".css"], mode: "css", execution: "sandbox-preview", offline: true, limitations: "Preview only; CSS is applied to the local HTML file." },
  { id: "javascript", name: "JavaScript", extensions: [".js"], mode: "javascript", execution: "sandbox-preview", offline: true, limitations: "Runs only in a sandboxed preview with output and error limits." },
  { id: "typescript", name: "TypeScript", extensions: [".ts"], mode: "typescript", execution: "manual", offline: true, limitations: "Editing and export are supported; complete type checking is not provided in-browser." },
  { id: "python", name: "Python", extensions: [".py"], mode: "python", execution: "manual", offline: false, limitations: "Manual practice until a separately audited Pyodide runtime is downloaded." },
  { id: "sql", name: "SQL (SQLite dialect)", extensions: [".sql"], mode: "sql", execution: "manual", offline: true, limitations: "SQL editing and export are supported; no database runtime is bundled yet." },
  ...(["c", "cpp", "java", "php", "go", "rust", "kotlin", "csharp"] as const).map((id) => ({ id, name: id === "cpp" ? "C++" : id[0].toUpperCase() + id.slice(1), extensions: [`.${id}`], mode: id, execution: "manual" as const, offline: true, limitations: "Starter template and export are supported; compile locally in a trusted environment." })),
];

export type Phase11Challenge = { id: string; slug: string; title: string; category: string; difficulty: string; language: string; statement: string; prompt: string; expected: string; starter: string; xp: number; relatedLesson?: string };
export const phase11Challenges: Phase11Challenge[] = [
  { id: "ph11-js-output-001", slug: "javascript-output-basics", title: "Predict the JavaScript output", category: "Problem solving", difficulty: "beginner", language: "JavaScript", statement: "Read a short expression and predict its output before checking the answer.", prompt: "What does `String(2 + 3)` produce?", expected: "5", starter: "// Write your reasoning here\n", xp: 30 },
  { id: "ph11-html-card-001", slug: "accessible-html-card", title: "Build an accessible card", category: "Frontend", difficulty: "beginner", language: "HTML", statement: "Create a card with one heading, one paragraph, and a descriptive link.", prompt: "Which element should contain the card's main heading?", expected: "h2", starter: "<!-- Use semantic HTML and a descriptive link -->\n", xp: 30 },
  { id: "ph11-sql-group-001", slug: "sql-group-by", title: "Group inventory totals", category: "SQL", difficulty: "intermediate", language: "SQL", statement: "Practice grouping rows by category and calculating a total.", prompt: "Which clause groups rows before an aggregate is calculated?", expected: "GROUP BY", starter: "SELECT category, SUM(quantity)\nFROM inventory\n", xp: 30 },
  { id: "ph11-python-list-001", slug: "python-list-filter", title: "Filter a Python list", category: "Algorithms", difficulty: "beginner", language: "Python", statement: "Write a local Python solution and export it for trusted execution.", prompt: "Which construct is commonly used to transform each item in a list?", expected: "list comprehension", starter: "values = [1, 2, 3, 4]\n", xp: 30 },
];

export type InterviewQuestion = { id: string; category: string; topic: string; difficulty: string; question: string; answer: string; mistakes: string; followUp: string };
export const interviewQuestions: InterviewQuestion[] = [
  { id: "ph11-interview-js-001", category: "JavaScript", topic: "Language fundamentals", difficulty: "junior", question: "What is the difference between let, const, and var?", answer: "let and const are block scoped; const prevents reassignment; var is function scoped and has older hoisting behavior.", mistakes: "Do not say const makes nested objects immutable.", followUp: "When would a closure retain a variable?" },
  { id: "ph11-interview-web-001", category: "HTML", topic: "Accessibility", difficulty: "intern", question: "Why should a button be used for an action instead of a div?", answer: "A button carries keyboard, focus, and assistive-technology semantics by default.", mistakes: "ARIA cannot automatically reproduce every native interaction correctly.", followUp: "How would you make a custom dialog keyboard accessible?" },
  { id: "ph11-interview-sql-001", category: "SQL", topic: "Query design", difficulty: "mid", question: "What is the purpose of an index?", answer: "An index can speed up selected lookups and ordering at the cost of storage and write maintenance.", mistakes: "An index is not always beneficial and does not replace query planning.", followUp: "Which query plan evidence would you inspect?" },
  { id: "ph11-interview-system-001", category: "System Design", topic: "Boundaries", difficulty: "senior", question: "How would you design a reliable course catalog?", answer: "Define a stable content contract, bounded pagination, cache policy, failure states, ownership, observability, and a safe fallback for published static content.", mistakes: "Do not jump straight to a vendor without defining the contract and failure modes.", followUp: "How would you preserve offline learner state during a migration?" },
  { id: "ph11-interview-python-001", category: "Python", topic: "Testing", difficulty: "junior", question: "Why isolate side effects from pure logic in a Python service?", answer: "Pure logic is easier to test deterministically, while side effects can be covered with focused integration tests.", mistakes: "Isolation does not mean avoiding all integration tests.", followUp: "Where should input validation happen?" },
];

export type Roadmap = { id: string; title: string; objective: string; prerequisites: string; nodes: { id: string; title: string; description: string; optional?: boolean }[] };
export const phase11Roadmaps: Roadmap[] = [
  { id: "frontend-developer", title: "Frontend Developer", objective: "Build accessible, responsive interfaces and ship maintainable browser applications.", prerequisites: "Basic computer and browser familiarity.", nodes: [{ id: "html-css", title: "HTML and CSS foundations", description: "Semantic structure, layout, responsive design, and accessible states." }, { id: "javascript", title: "JavaScript fundamentals", description: "Data, functions, events, async work, and browser APIs." }, { id: "testing", title: "Testing and quality", description: "Unit, accessibility, and browser workflow verification." }, { id: "projects", title: "Portfolio projects", description: "Build and document a project with a clear user outcome." }] },
  { id: "python-developer", title: "Python Developer", objective: "Progress from Python fundamentals to tested data and service workflows.", prerequisites: "Basic programming concepts are helpful.", nodes: [{ id: "python-core", title: "Python core", description: "Types, control flow, functions, collections, and modules." }, { id: "data", title: "Data and persistence", description: "Files, SQL concepts, validation, and safe boundaries." }, { id: "testing", title: "Testing", description: "Repeatable tests, fixtures, errors, and maintainable design." }, { id: "project", title: "Applied project", description: "Plan, build, verify, and explain a small Python project." }] },
  { id: "full-stack-developer", title: "Full-stack Developer", objective: "Connect a polished interface to reliable APIs and data contracts.", prerequisites: "Comfort with one programming language.", nodes: [{ id: "web", title: "Web platform", description: "HTTP, HTML, CSS, JavaScript, routing, and accessibility." }, { id: "api", title: "API contracts", description: "Validation, status codes, authorization, and safe errors." }, { id: "data", title: "Data boundaries", description: "Relational modeling, indexes, migrations, and backups." }, { id: "delivery", title: "Delivery", description: "Testing, CI, observability, and safe release decisions." }] },
];

export const achievementDefinitions = [
  { id: "first-workspace", title: "First Workspace", description: "Create and save a local coding workspace.", category: "Getting started", threshold: 1, metric: "workspaces", xp: 20 },
  { id: "questions-reviewed-5", title: "Interview Warm-up", description: "Review five interview questions.", category: "Interview", threshold: 5, metric: "reviewedQuestions", xp: 50 },
  { id: "goal-complete", title: "Goal Setter", description: "Complete a local learning goal.", category: "Consistency", threshold: 1, metric: "completedGoals", xp: 40 },
  { id: "xp-100", title: "Coding Explorer", description: "Earn 100 XP from recorded local learning events.", category: "Learning", threshold: 100, metric: "xp", xp: 50 },
] as const;
