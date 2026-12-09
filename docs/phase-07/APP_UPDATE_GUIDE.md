# App update guide

When a new service worker reaches `waiting`, the UI displays an update notification. The user chooses when to activate it; there is no forced reload while editing. Learner state and Admin Studio drafts live outside the service-worker caches and therefore survive worker replacement.
