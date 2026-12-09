# Execution Security

Preview code runs in an iframe with `sandbox="allow-scripts"`, without same-origin, storage, or network permissions. Console messages are length-limited before display. This is a browser safety boundary, not a substitute for a server-side untrusted-code runner.
