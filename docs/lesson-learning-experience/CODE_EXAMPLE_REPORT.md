# Code example report

`CodeBlock` is now shared by authored lesson content, examples, and syntax references. It preserves source text, provides language and filename labels where available, uses line numbers for source examples, supports horizontal scrolling, and exposes an accessible Copy code button with copied feedback.

Expected output is only labelled when authored content or a syntax reference supplies it. The lesson reader does not label a source block as actual execution output. Existing browser playgrounds continue to own actual execution/preview output; unsupported languages receive manual-practice guidance instead of a fabricated run result.

The lightweight renderer retains the existing dependency-free C highlighting path and uses the existing reviewed syntax-reference data where the API links a lesson to published syntax entries.
