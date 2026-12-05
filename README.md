# diff.js

**diff.js** is a modular text comparison library for JavaScript and TypeScript. It provides algorithms and components for comparing, analyzing, formatting and rendering text differences.

The library consists of independent modules that can be used separately or through the high-level `Diff` class.

## Features

- **[Algorithms](#algorithms)** – Myers, LCS, Hunt–Szymanski, Patience and Histogram.
- **[Comparators](#comparators)** – Exact, whitespace-aware, case-insensitive and Unicode-aware comparison.
- **[Tokenizers](#tokenizers)** – Word, character and custom tokenization.
- **[Processors](#processors)** – Compare, Normalize and Defragment.
- **[Formatters](#formatters)** – Inline, side-by-side and unified output.
- **[Renderers](#renderers)** – ANSI, ASCII and HTML output, plus custom renderers.
- **[Statistics](#analyzer)** – Counts for lines, characters, tokens and edit operations.
- **[Hunks](#hunks--magnitude)** – Grouping of changes with configurable context.
- **[Analysis](#analysis)** – Similarity scores, heatmaps and change magnitude.
- **[Modular API](#high-level-api)** – Individual components and a high-level `Diff` interface.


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

The built-in implementations – addressable via `ALGORITHMS` collection – are:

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

Comparators define how two elements are evaluated for equality. They implement the `Comparator` interface and operate on `Comparable` values:

```ts
interface Comparable< C = string > {
  value: C;
}

interface Comparator< C extends Comparable > {
  equals: ( o: C, m: C ) => boolean;
  key?: ( value: C ) => unknown;
}
```

`equals` compares two elements and returns a boolean. The optional `key` function provides a lookup key for algorithms that support key-based matching.

The exported `COMPARATORS` collection provides the following built-in comparator factories:

| Comparator | Behavior |
|---|---|
| `exact` | Compares values without normalization. |
| `whitespace` | Removes all whitespace before comparison. |
| `collapsedWhitespace` | Trims leading and trailing whitespace and replaces consecutive whitespace with a single space. |
| `trimmed` | Removes leading and trailing whitespace. |
| `caseInsensitive` | Converts values to lowercase before comparison. |
| `unicode` | Normalizes values to NFC before comparison. |

Comparators can be configured independently for line and token comparisons through `DiffOptions.engine.comparator` and `DiffOptions.engine.tokenComparator`. Both default to `exact`.

### Comparator Options

All comparator factories accept optional `ComparatorOptions`:

```ts
interface ComparatorOptions {
  lineEndings?: boolean;
}
```

`lineEndings` defaults to `true`. For line values, different line-ending sequences are therefore treated as differences even when the normalized content matches. Setting the option to `false` excludes line endings from the comparison. This option has no effect on values without line-ending metadata, such as tokens.

### Custom Comparators

`createComparator()` creates a comparator from a normalization function:

```ts
const comparator = createComparator(
  value => value.toLowerCase().replace( /[^a-z0-9]/g, '' )
);
```

The factory applies the normalization function to both values before comparing them and also provides a corresponding `key` function.

A custom comparator can alternatively implement `Comparator<C>` directly. Both approaches can be used for line and token comparisons.


## Tokenizers

Tokenizers split line content into tokens for fine-grained comparison. Tokenization is optional and is performed only for changed lines when token-level formatting is used.

A tokenizer implements the following interface:

```ts
interface Tokenizer< T extends TokenMeta = {} > {
  tokenize ( text: string ) : Token< T >[];
}
```

Each `Token` contains the following properties:

- `type`: Token category.
- `value`: Token content.
- `start`: Start offset in the input string.
- `end`: End offset in the input string.

`TokenMeta` serves as the base type for custom token metadata. Additional properties can be defined through the generic type parameter:

```ts
type TokenMeta = object;

type Token< T extends TokenMeta = {} > = T & {
  readonly type: string;
  readonly value: string;
  readonly start: number;
  readonly end: number;
};
```

The built-in implementations are:

| Class | Identifier | Description |
|---|---|---|
| `Word` | `word` | Uses `Intl.Segmenter` with word granularity. Tokens are classified as `word`, `whitespace` or `punctuation`. |
| `Character` | `character` | Splits text into Unicode grapheme clusters. Each token has the type `character`. |
| `Custom` | – | Delegates tokenization to a supplied callback. |

`TokenizerOptions` supports an optional `locale` property, which is passed to the built-in segmenters:

```ts
interface TokenizerOptions {
  locale?: string;
}
```

The built-in tokenizers are available through the `TOKENIZERS` collection and can be configured through `DiffOptions.engine.tokenizer`. Custom tokenizer instances and constructors can also be supplied.

### Custom Tokenizers

`CustomTokenizerOptions` defines the callback used by the `Custom` tokenizer:

```ts
interface CustomTokenizerOptions< T extends TokenMeta = {} > {
  callback ( text: string ) : Token< T >[];
}
```

The callback receives the input string and returns an array of tokens. Each token must provide a `type`, `value`, `start` and `end` property. The offsets refer to positions in the input string.


## Engine

The `Engine` compares two text inputs and processes the resulting comparison through an ordered sequence of processors. It accepts `EngineOptions` and processes an `Input`:

```ts
interface Input {
  original: string;
  modified: string;
}

interface EngineOptions< T extends TokenMeta = {} > {
  algorithm?: Algorithm;
  comparator?: Comparator< Line >;
  tokenizer?: Tokenizer< T >;
  tokenAlgorithm?: Algorithm;
  tokenComparator?: Comparator< Token< T > >;
  processors?: Processor< T >[];
}
```

The default configuration uses the following settings:

- `Myers` for line comparison.
- Exact comparison for lines and tokens.
- The configured line algorithm for token comparison, unless `tokenAlgorithm` specifies a separate algorithm.
- No tokenization unless a tokenizer is provided.
- `Compare` as the default processor.

`process()` returns a `Result` containing both input strings and the generated line-level edit script:

```ts
interface Result< T extends TokenMeta = {} > {
  original: string;
  modified: string;
  script: LineScript< T >[];
}
```

### Edit Script

Each `LineScript` entry represents an operation between the original and modified text. It contains the corresponding `Line` objects, an operation and, when tokenization is enabled for a changed line, an optional token-level `EditScript`. A missing line is represented by `null`.

```ts
interface LineScript< T extends TokenMeta = {} > {
  original: Line | null;
  modified: Line | null;
  operation: LineOperation;
  edit?: EditScript< T >;
}

interface EditScript< T extends TokenMeta = {} > {
  original: Token< T >[];
  modified: Token< T >[];
  operations: Operation[];
}
```

Line-level operations include `equal`, `insert`, `delete` and `change`. Token-level operations include `equal`, `insert` and `delete`:

| Type | Meaning |
|---|---|
| `equal` | Matching ranges on both sides. |
| `insert` | A range exists only in the modified text. |
| `delete` | A range exists only in the original text. |
| `change` | A line was replaced by another line. |

`Operation` defines token-level operations. `LineOperation` extends these types with `change`, which is used exclusively by the line-level script.

Operation ranges use the following structure:

```ts
interface Range {
  readonly start: number;
  readonly length: number;
}
```

`start` specifies a zero-based index in the corresponding sequence. `length` specifies the number of elements in the range. Insertions and deletions have a zero-length range on the side without content.

### Processors

Processors implement the `Processor` interface and receive the current `Result` together with the engine context:

```ts
interface Processor< T extends TokenMeta = {} > {
  process ( result: Result< T >, context: EngineContext< T > ) : Result< T >;
}
```

Processors are executed in the order specified by `EngineOptions.processors`. The default pipeline contains only `Compare`.

The built-in processors are:

| Class | Identifier | Description |
|---|---|---|
| `Compare` | `compare` | Parses both inputs into lines, compares them using the configured algorithm and creates the line-level edit script. When a tokenizer is provided, paired changed lines also receive token-level edit scripts.
| `Defragment` | `defragment` | Merges token-level changes separated by short equal ranges into larger delete and insert operations. The maximum gap is configurable through `maxGap`, which defaults to `1`. |
| `Normalize` | `normalize` | Refines token-level edit scripts by identifying matching prefixes and suffixes around changed ranges, using the configured token comparator. |

The built-in processors are available through the `PROZESSORS` collection. Processor instances and constructors can also be supplied through `EngineOptions.processors`.

### Lines

The `LineParser` splits text into `Line` objects:

```ts
interface Line {
  readonly value: string;
  readonly ending: string;
  readonly offset: number;
  readonly contentEnd: number;
  readonly end: number;
}
```

The parser recognizes the following line-ending sequences: `LF`, `CRLF`, `CR`, Unicode line separator (`LS`) and paragraph separator (`PS`). A final line without a line ending is retained.

The offsets refer to positions in the original input string. `offset` marks the beginning of the line, `contentEnd` marks the end of its content, and `end` marks the end of the line including its line ending.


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
