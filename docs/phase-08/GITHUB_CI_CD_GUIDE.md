# GitHub CI/CD guide

`.github/workflows/quality.yml` now includes an `apps/platform` job that installs from its lockfile, validates content/offline manifests/SEO, typechecks, and builds. Existing legacy frontend/backend jobs were preserved. `.github/workflows/security.yml` runs the platform dependency audit on pull requests, main pushes, schedules, and manual dispatch.

Branch protection, required-check configuration, and deployment promotion were not changed automatically. Configure them in GitHub after reviewing the actual check names.
