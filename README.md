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

The library separates comparison, analysis, formatting and rendering:

1. **Engine:** Compares two texts and produces a structured `Result` containing the edit script.
2. **Analysis:** Inspects the edit script to calculate statistics, similarity, heatmaps and change blocks.
3. **Formatting:** Converts the result into inline, side-by-side or unified data.
4. **Rendering:** Turns formatted data into strings or custom output representations.

The edit script is the common foundation for all subsequent operations. Comparison does not depend on formatting or rendering, and the same result can be reused for different purposes.
