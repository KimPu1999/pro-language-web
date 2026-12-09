export type LabCategory = "Programming" | "Debugging" | "Data" | "Web" | "Systems" | "Delivery" | "Security";
export type LabDifficulty = "Beginner" | "Intermediate" | "Advanced";
export type LabMode = "Browser runtime" | "Simulation" | "Manual practice";

export type VirtualLab = {
  id: string;
  title: string;
  description: string;
  category: LabCategory;
  difficulty: LabDifficulty;
  mode: LabMode;
  duration: number;
  xp: number;
  icon: string;
  accent: string;
  lessons: number;
  progress?: number;
  offline: boolean;
  route?: string;
  tags: string[];
};

export const labCategories: { label: string; icon: string; count: number }[] = [
  { label: "All labs", icon: "⌘", count: 24 }, { label: "Programming", icon: "</>", count: 5 },
  { label: "Debugging", icon: "⌁", count: 3 }, { label: "Data & SQL", icon: "▤", count: 4 },
  { label: "Web design", icon: "◈", count: 3 }, { label: "Systems", icon: "◎", count: 4 },
  { label: "Delivery", icon: "↗", count: 3 }, { label: "Security", icon: "◇", count: 2 },
];

export const virtualLabs: VirtualLab[] = [
  { id: "js-runtime-foundations", title: "JavaScript Runtime Foundations", description: "Trace values through the runtime, write functions, and make your first browser-safe program run.", category: "Programming", difficulty: "Beginner", mode: "Browser runtime", duration: 28, xp: 180, icon: "JS", accent: "#f5c451", lessons: 8, progress: 64, offline: true, tags: ["JavaScript", "Variables", "Functions"] },
  { id: "debug-the-checkout", title: "Debug the Checkout Flow", description: "Follow a deterministic execution trace to find three bugs hiding in a checkout calculation.", category: "Debugging", difficulty: "Intermediate", mode: "Simulation", duration: 35, xp: 240, icon: "⌁", accent: "#ef8b6b", lessons: 6, progress: 22, offline: true, route: "/labs/debugging", tags: ["Breakpoints", "Call stack", "Tracing"] },
  { id: "sql-student-report", title: "SQL: Build a Student Report", description: "Query a local classroom dataset with joins, aggregates, and a window function.", category: "Data", difficulty: "Intermediate", mode: "Simulation", duration: 42, xp: 300, icon: "SQL", accent: "#75d0c1", lessons: 7, offline: true, route: "/labs/sql", tags: ["SQLite", "Joins", "Reports"] },
  { id: "api-contracts", title: "Design a Reliable API", description: "Shape a REST contract, handle validation errors, and inspect responses in a local API simulator.", category: "Data", difficulty: "Intermediate", mode: "Simulation", duration: 38, xp: 260, icon: "API", accent: "#9b8cf5", lessons: 5, offline: true, route: "/labs/api", tags: ["REST", "HTTP", "JSON"] },
  { id: "responsive-product-card", title: "Responsive Product Card", description: "Turn a visual brief into an accessible, responsive component with HTML and CSS.", category: "Web", difficulty: "Beginner", mode: "Browser runtime", duration: 25, xp: 160, icon: "✦", accent: "#e984ba", lessons: 5, offline: true, tags: ["HTML", "CSS", "Accessibility"] },
  { id: "memory-map", title: "Read a Memory Map", description: "Explore stack frames, heap objects, references, and safe memory-leak simulations.", category: "Systems", difficulty: "Advanced", mode: "Simulation", duration: 45, xp: 360, icon: "▦", accent: "#70a9e8", lessons: 6, offline: true, tags: ["Stack", "Heap", "References"] },
  { id: "git-rescue-mission", title: "Git Rescue Mission", description: "Recover a tangled branch history using commits, resets, merges, and a careful reflog.", category: "Delivery", difficulty: "Intermediate", mode: "Manual practice", duration: 30, xp: 220, icon: "◆", accent: "#d69a68", lessons: 5, offline: false, route: "/cloud-labs/git", tags: ["Git", "Branches", "Reflog"] },
  { id: "threat-modeling", title: "Threat Model a Notes App", description: "Map trust boundaries and choose mitigations for a small notes application.", category: "Security", difficulty: "Advanced", mode: "Manual practice", duration: 40, xp: 320, icon: "◇", accent: "#e97985", lessons: 4, offline: false, route: "/cybersecurity/threat-modeling", tags: ["STRIDE", "Threats", "Mitigations"] },
  { id: "system-design-notifications", title: "System Design: Notifications", description: "Design a resilient notification service with queues, retries, and observable failure modes.", category: "Systems", difficulty: "Advanced", mode: "Simulation", duration: 50, xp: 420, icon: "◎", accent: "#8eb2f0", lessons: 8, offline: true, tags: ["Architecture", "Queues", "Scale"] },
  { id: "test-the-parser", title: "Test the Input Parser", description: "Build a focused test matrix and repair edge cases without overfitting to one example.", category: "Programming", difficulty: "Intermediate", mode: "Browser runtime", duration: 32, xp: 250, icon: "✓", accent: "#7ecb94", lessons: 6, offline: true, tags: ["Tests", "Edge cases", "Assertions"] },
];

export const featuredLab = virtualLabs[0];
export const recommendedLabs = virtualLabs.slice(1, 4);
