# Fixed components

- `frontend/components/algorithms-visualizer.tsx`: responsive cells, `min-w-0`, wrapped controls, internal array scrolling, semantic surfaces, and structured complexity rows.
- `frontend/components/data-structures-visualizer.tsx`: the same responsive container contract for arrays and stacks.
- `frontend/lib/static-course-content.ts`: semantic fallback resolution for lessons missing legacy syntax IDs.
- `frontend/app/globals.css`: maps remaining legacy visualizer surfaces to the active theme tokens inside lesson content.
- `frontend/tests/algorithm-responsive.spec.ts`: 13-viewport overflow matrix and screenshot capture.
