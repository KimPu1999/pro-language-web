# Preview Security Report

The HTML playground now sanitizes learner markup before constructing an isolated preview document, removes active elements/event attributes/unsafe URLs, applies a restrictive CSP, uses an empty sandbox, blocks forms/popups/top navigation, and avoids parent-DOM insertion. This does not claim a full browser security audit.

