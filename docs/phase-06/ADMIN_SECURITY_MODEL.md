# Admin security model

Admin Studio stores drafts locally and contains no Git token, deployment secret, or server credential. Published content is read-only in the browser. Local storage is not an access-control boundary: anyone with access to the browser profile can inspect or delete it, so sensitive data must not be entered there.
