# Progress verification

The reader keeps the existing browser/API architecture:

- `visitLesson` records last viewed lesson activity when the existing endpoint accepts it.
- `courseProgress` supplies course and lesson completion state.
- Mark complete and mark incomplete both call the existing lesson progress endpoint.
- Bookmark uses the existing lesson bookmark endpoint and CSRF token.
- Notes continue through the existing notebook component.
- Course/module/lesson URLs use stable published slugs.

The reader never marks a lesson complete because the learner reached the bottom of the page, opened a solution, or selected a tab.
