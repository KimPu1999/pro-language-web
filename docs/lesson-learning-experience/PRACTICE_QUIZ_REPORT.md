# Practice and quiz report

Practice content is sourced from authored `Practice exercises` and `Exercises` sections. Solutions are grouped behind native disclosure controls and opening a solution does not mark an exercise verified. Existing browser labs are mounted only after the learner selects Practice.

Quiz content is fetched from the existing lesson quiz API. Multiple-choice, true/false, and optionless fill-in responses are represented by the appropriate controls. Submission continues through the existing API and CSRF flow, displays the returned score/feedback, and offers a retry without inventing a score. When no published quiz is returned, the Quiz tab is not added.

No lesson-linked project record exists on the current `Lesson` type, so no Project tab is shown. This is an intentional content-integrity decision.
