# Playground Architecture

The playground is a client component backed by versioned localStorage workspaces. Files are plain text, edits are debounced into storage, and HTML/CSS/JavaScript are composed into a sandboxed iframe. Exported HTML is explicit and local.
