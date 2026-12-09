# Quiz system

`lib/static-content/quizzes.ts` aggregates lesson quizzes and their public prompts/options/explanations. The player supports question navigation, selection state, explanation review, and local attempt persistence.

The verified export contains 28,625 questions but no correct-answer keys. Therefore Phase 05 exposes review mode and stores `score: null`; it does not fabricate scores or claim automatic grading. Secure/server-graded quiz interaction remains outside the frontend-only scope.
