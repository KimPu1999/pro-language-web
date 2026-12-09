# Git publishing guide

1. Export and download the release JSON from `/admin/publishing`.
2. Review validation output and the package contents.
3. Apply approved changes in the repository using the existing content workflow.
4. Run typecheck, content audit, build, and deployment checks.
5. Commit and push through the normal trusted Git environment.

The browser cannot safely authenticate Git, create a real commit, push, or prove Vercel deployment. Any UI saying otherwise would be misleading.
