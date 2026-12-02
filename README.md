# diff.js

A modular text diff library for JavaScript and TypeScript, built around interchangeable algorithms and a line-first comparison engine. It provides token-level diffs, structured analysis, multiple output formats and customizable renderers.


## Features

- **Multiple diff algorithms:** Myers, LCS, Hunt–Szymanski, Patience and Histogram.
- **Line-first comparison:** Efficient line comparison with optional token-level diffs for changed lines.
- **Flexible comparison:** Built-in comparators for exact, whitespace, case-insensitive and Unicode-normalized comparisons.
- **Tokenization:** Word, character and custom tokenizers, including Unicode grapheme support.
- **Multiple formats:** Inline, side-by-side and unified output.
- **Built-in renderers:** ANSI, ASCII and HTML, with support for custom renderers.
- **Detailed analysis:** Line, character, token, operation, block, pattern and distribution statistics.
- **Change visualization:** Heatmaps and per-hunk magnitude metrics.
- **Similarity scoring:** Retention, similarity and combined scores with configurable weighting.
- **Extensible architecture:** Custom algorithms, comparators, tokenizers and renderers.
