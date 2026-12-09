import { describe, expect, it } from "vitest";
import { achievementDefinitions, interviewQuestions, phase11Challenges, phase11Roadmaps, playgroundLanguages } from "../lib/phase11-data";
import { addXp, escapeHtml, type Phase11Record } from "../lib/phase11-storage";

const record: Phase11Record = { reviewedQuestions: [], difficultQuestions: [], completedChallenges: [], completedGoals: [], workspacesCreated: 0, xp: 0, xpEvents: [], activities: [] };

describe("Phase 11 local learning primitives", () => {
  it("keeps the execution contract explicit", () => {
    expect(playgroundLanguages.filter(item => item.execution === "sandbox-preview").map(item => item.id)).toEqual(["html", "css", "javascript"]);
    expect(playgroundLanguages.filter(item => item.execution === "manual")).toHaveLength(11);
  });

  it("records XP idempotently", () => {
    const once = addXp(record, "event-1", "test", 30);
    const twice = addXp(once, "event-1", "test", 30);
    expect(once.xp).toBe(30);
    expect(twice).toEqual(once);
  });

  it("escapes exported learner text", () => {
    expect(escapeHtml(`<script>alert("x")</script>`)).toBe("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
  });

  it("has stable local content IDs", () => {
    expect(new Set(phase11Challenges.map(item => item.id)).size).toBe(phase11Challenges.length);
    expect(new Set(interviewQuestions.map(item => item.id)).size).toBe(interviewQuestions.length);
    expect(phase11Roadmaps).toHaveLength(3);
    expect(achievementDefinitions).toHaveLength(4);
  });
});
