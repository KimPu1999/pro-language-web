# Root-cause report

The reported mobile clipping came from the visualizer's nested layout, not from the lesson reading shell. The algorithm and data-structure visualizers used desktop-sized `min-w-*` cells, fixed dark surfaces, a grid track without an explicit `minmax(0, 1fr)`, and a single long control row. The lesson Syntax fallback had a separate data issue: lessons with authored syntax sections but no exported `syntax_reference_ids` were treated as having no reference.

The repair keeps a deliberate horizontal scroll area only around arrays, while the page, cards, controls, and complexity information remain width-constrained.
