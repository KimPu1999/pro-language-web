# Security audit

The frontend continues to avoid executing learner code in the main application context. Static lesson data is read through a path-checked loader; JSON-LD escapes script-sensitive characters; public routes do not expose Admin Studio draft storage. Frontend-only login or Admin Studio controls are not treated as authorization.

Dependency audit is pending network-enabled CI because local registry DNS was unavailable. Secret scanning, external URL verification, and deployed header checks remain required release gates.
