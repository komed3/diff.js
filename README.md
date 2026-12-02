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


## Installation

```bash
npm install @komed3/diff.js
```

**Requirements:** Node.js 18 or later.


## Getting Started

```ts
import { Diff } from '@komed3/diff.js';

const diff = new Diff(
  'The quick brown fox\njumps over the dog.',
  'The quick red fox\njumps over the lazy dog.',
  {
    engine: { tokenizer: 'word' },
    format: { granularity: 'token' }
  }
);

const output = diff.unified();
console.log( output.ansi().out() );
```

The comparison is performed when the `Diff` instance is created. Formatting and rendering are performed separately, allowing the same comparison result to be reused in different output formats.


## Core Concepts

The library follows a simple workflow:

1. **Compare:** `Diff` uses `Engine` to create a structured edit script.
2. **Analyze:** The edit script can be inspected through analysis, similarity and heatmap functionality.
3. **Format:** A formatter transforms the comparison result into inline, side-by-side or unified data.
4. **Render:** An output renderer turns the formatted data into a string or another custom representation.

The edit script is the common foundation for formatting and analysis. This keeps comparison logic independent of presentation.


## API Reference

### Diff

`Diff` is the main entry point. It stores the original inputs and the comparison result, and provides access to formatting and analysis.

See [Diff API](#diff-api) for constructors, factory functions and method signatures.
