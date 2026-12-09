# Backup and Restore Report

Learner backup and Admin Studio backup are separate browser flows. Admin drafts/revisions/validation reports use IndexedDB with a LocalStorage fallback; learner and offline packages use separate repositories. Malformed/schema-version inputs are rejected by the current validation paths. A fresh-browser restore drill was not performed, so guaranteed recovery is not claimed.
