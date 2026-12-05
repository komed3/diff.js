# diff.js

**diff.js** is a modular text comparison library for JavaScript and TypeScript. It provides algorithms and components for comparing, analyzing, formatting and rendering text differences.

The library consists of independent modules that can be used separately or through the high-level `Diff` class.

## Features

- **Diff algorithms:** Myers, LCS, Hunt–Szymanski, Patience and Histogram.
- **Comparators:** Exact, whitespace-aware, case-insensitive and Unicode-aware comparison.
- **Tokenizers:** Word, character and custom tokenization.
- **Processors:** Compare, Normalize and Defragment.
- **Formatters:** Inline, side-by-side and unified output.
- **Renderers:** ANSI, ASCII and HTML output, plus custom renderers.
- **Statistics:** Counts for lines, characters, tokens and edit operations.
- **Hunks:** Grouping of changes with configurable context.
- **Analysis:** Similarity scores, heatmaps and change magnitude.
- **Modular API:** Individual components and a high-level `Diff` interface.


## Installation

The package requires **Node.js 18 or later**.

```bash
npm install @komed3/diff.js
```
