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


## Usage

`diff.js` supports both a default export and named exports. The default export provides access to the `Diff` class and all public modules; named exports allow individual imports.

### ESM

```js
import diffJs, { Diff, Myers, Word } from '@komed3/diff.js';

// Default export
const comparison = new diffJs( original, modified );
// Named export
const comparison = new Diff( original, modified );

const output = comparison.unified();
console.log( output.ansi().out() );
```

### CommonJS

```js
const diffJs = require( '@komed3/diff.js' );
const { Diff, Myers, Word } = require( '@komed3/diff.js' );

// Default export
const comparison = new diffJs( original, modified );
// Named export
const comparison = new Diff( original, modified );

const output = comparison.unified();
console.log( output.ansi().out() );
```

### Browser Bundle

The browser bundle exposes the default export as `diffJs`, including individual modules as static properties.

```html
<script src="https://cdn.jsdelivr.net/npm/@komed3/diff.js@1.0.0/bundle"></script>
<script>
  const comparison = new diffJs( original, modified );
  const output = comparison.unified();

  console.log( output.ansi().out() );
</script>
```


## Core Concepts

The library separates text comparison into four stages:

1. **Engine:** Compares two texts and produces a structured `Result` containing the edit script.
2. **Analysis:** Evaluates the edit script to calculate statistics, similarity, heatmaps and change blocks.
3. **Formatting:** Converts the result into inline, side-by-side or unified data.
4. **Rendering:** Converts formatted data into strings or other output representations.

The edit script forms the common foundation for all subsequent operations. Comparison remains independent of formatting and rendering, allowing a single result to be reused for different output formats and analyses.


## Algorithms

An algorithm implements the `Algorithm` interface:

```ts
interface Algorithm {
  diff < C extends Comparable > ( seq: Sequence< C > ) : Operation[];
}
```

The algorithm receives a `Sequence<C>` containing both input arrays and the configured comparator functions:

```ts
interface Sequence< C extends Comparable > {
  original: readonly C[];
  modified: readonly C[];
  equals: ( o: C, m: C ) => boolean;
  key?: ( value: C ) => unknown;
}
```

`equals` performs element comparisons according to the configured comparator. The optional `key` function provides a lookup key for matching elements. The algorithm returns an array of edit operations (`equal`, `insert` and `delete`).

The built-in implementations are:

| Class | Identifier | Description |
|---|---|---|
| `Myers` | `myers` | Myers' shortest edit script algorithm. |
| `LCS` | `lcs` | Longest Common Subsequence using dynamic programming. |
| `HuntSzymanski` | `huntSzymanski` | LCS-based algorithm optimized for sparse matches. |
| `Patience` | `patience` | Uses unique common elements as anchors and selects an increasing subsequence. |
| `Histogram` | `histogram` | Selects anchors based on element occurrence frequencies. |

Algorithms can be specified as instances, constructors or identifiers through `DiffOptions.engine.algorithm` and `DiffOptions.engine.tokenAlgorithm`. The `Engine` constructor accepts `Algorithm` instances directly through `EngineOptions`.

### Custom Algorithms

Custom algorithms implement the `Algorithm` interface and return valid operations with ranges relative to the supplied sequences:

```ts
import type { Algorithm, Comparable, Sequence, Operation } from '@komed3/diff.js';

class MyAlgorithm implements Algorithm {
  public diff < C extends Comparable > ( seq: Sequence< C > ) : Operation[] {
    // Return equal, insert and delete operations.
    return [];
  }
}
```

The engine supplies the configured comparator to the algorithm through `Sequence`. Custom implementations should use `seq.equals` for element comparisons to preserve the configured comparison semantics. The optional `seq.key` function can be used to accelerate candidate lookup.


## Comparators


## Tokenizers


## Engine


## Hunks & Magnitude


## Analysis

### Analyzer

### Similarity

### Heatmap


## Formatters


## Renderers


## High-level API


## Public Exports


## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.  
© Copyright 2026 Paul Köhler (komed3).
