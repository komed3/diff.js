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

### Module Formats

The package provides separate entry points for ECMAScript Modules (`ESM`) and CommonJS (`CJS`). Package managers and compatible bundlers resolve the appropriate entry point automatically.

**ES Modules**

```ts
import { Diff, diff } from '@komed3/diff.js';

const comparison = new Diff( original, modified );
const result = diff( original, modified );
```

**CommonJS**

```js
const { Diff, diff } = require( '@komed3/diff.js' );

const comparison = new Diff( original, modified );
const result = diff( original, modified );
```

**Browser Bundle**

A standalone browser bundle is available through the `@komed3/diff.js/bundle` package subpath. It can be loaded directly from a CDN without a module bundler:

```html
<script src="https://cdn.jsdelivr.net/npm/@komed3/diff.js@1.0.0/bundle"></script>
<script>
  const comparison = new diffJs( original, modified );
  const output = comparison.unified();

  console.log( output.ansi().out() );
</script>
```

The bundle exposes `diffJs` as a global variable. It provides the `Diff` constructor and the other runtime exports as properties.


## Core Concepts

The library separates comparison, analysis, formatting and rendering:

1. **Engine:** Compares two texts and produces a structured `Result` containing the edit script.
2. **Analysis:** Inspects the edit script to calculate statistics, similarity, heatmaps and change blocks.
3. **Formatting:** Converts the result into inline, side-by-side or unified data.
4. **Rendering:** Turns formatted data into strings or custom output representations.

The edit script is the common foundation for all subsequent operations. Comparison does not depend on formatting or rendering, and the same result can be reused for different purposes.


## Algorithms

An algorithm implements the `Algorithm` interface:

```ts
interface Algorithm {
  diff < C extends Comparable > ( seq: Sequence< C > ) : Operation[];
}
```

`Sequence<C>` provides the original and modified arrays, together with the comparator's `equals` and optional `key` functions. The algorithm returns an array of edit operations.

The built-in implementations are:

| Class | Identifier | Description |
|---|---|---|
| `Myers` | `myers` | Myers' shortest edit script algorithm. |
| `LCS` | `lcs` | Longest Common Subsequence using dynamic programming. |
| `HuntSzymanski` | `huntSzymanski` | LCS-based algorithm optimized for sparse matches. |
| `Patience` | `patience` | Patience diff strategy. |
| `Histogram` | `histogram` | Histogram-based diff strategy. |

Algorithms can be specified as instances, constructors or identifiers through `DiffOptions`. The `Engine` constructor accepts an `Algorithm` instance.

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

The engine supplies the configured comparator to the algorithm through `Sequence`. Custom implementations should use `seq.equals` for element comparisons to preserve the configured comparison semantics.


## Comparators

Comparators define the equality of two elements and are used by algorithms to evaluate matches. The comparison interface operates on `Comparable` values:

```ts
interface Comparable< C = string > {
  value: C;
}

interface Comparator< C extends Comparable > {
  equals: ( o: C, m: C ) => boolean;
  key?: ( value: C ) => unknown;
}
```

`equals` performs the element comparison and returns a boolean. The optional `key` function provides a lookup key for algorithms that support key-based matching.

The `COMPARATORS` collection provides the following built-in comparator factories:

| Comparator | Behavior |
|---|---|
| `exact` | Compares values without normalization. |
| `whitespace` | Removes all whitespace before comparison. |
| `collapsedWhitespace` | Trims leading and trailing whitespace and replaces consecutive whitespace with a single space. |
| `trimmed` | Removes leading and trailing whitespace. |
| `caseInsensitive` | Compares lowercase values. |
| `unicode` | Normalizes values to NFC before comparison. |

All comparator factories accept `ComparatorOptions`:

```ts
interface ComparatorOptions {
  lineEndings?: boolean;
}
```

`lineEndings` defaults to `true`. For line comparisons, different line-ending sequences are therefore treated as differences even when the line content matches. Setting the option to `false` excludes line endings from the comparison.

### Custom Comparators

`createComparator()` creates a comparator from a normalization function:

```ts
const comparator = createComparator(
  value => value.toLowerCase().replace( /[^a-z0-9]/g, '' )
);
```

A custom comparator can also implement `Comparator<C>` directly. Both approaches support line and token comparisons.


## Tokenizers

Tokenizers split text into tokens for fine-grained comparison. Tokenization is optional and is performed only for changed lines.

A tokenizer implements the following interface:

```ts
interface Tokenizer< T extends TokenMeta = {} > {
  tokenize ( text: string ) : Token< T >[];
}
```

Each `Token` contains the following properties:

- `type`: Token category.
- `value`: Token content.
- `start`: Start offset in the input line.
- `end`: End offset in the input line.

`TokenMeta` serves as the base type for custom token metadata. Additional properties can be defined through the generic type parameter.

The built-in implementations are:

- **`Word`** – Uses `Intl.Segmenter` with word granularity. Tokens are classified as `word`, `whitespace` or `punctuation`.
- **`Character`** – Splits text into Unicode grapheme clusters.
- **`Custom`** – Generates tokens through a supplied callback.

`TokenizerOptions` supports an optional `locale` property, which is used by the built-in segmenters.

### Custom tokenizers

Custom tokenizers use `CustomTokenizerOptions` to define the tokenization callback:

```ts
interface CustomTokenizerOptions< T extends TokenMeta = {} > {
  callback ( text: string ) : Token< T >[];
}
```

The callback receives the input string and returns an array of tokens. Each token must provide a `type`, `value`, `start` and `end` property. The offsets refer to positions in the input string.


## Engine

`Engine` performs the comparison of two text inputs. It accepts `EngineOptions` and processes an `Input`:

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
}
```

The default configuration uses the following settings:

- `Myers` for line comparison.
- Exact comparison for lines and tokens.
- The configured line algorithm for token comparison, unless `tokenAlgorithm` specifies a separate algorithm.
- No tokenization unless a tokenizer is provided.

```ts
const engine = new Engine( {
  algorithm: new Myers(),
  tokenizer: new Word()
} );

const result = engine.process( {
  original: 'Hello world',
  modified: 'Hello there'
} );
```

`process()` returns a `Result` containing both input strings and the generated line-level edit script:

```ts
interface Result< T extends TokenMeta = {} > {
  original: string;
  modified: string;
  script: LineScript< T >[];
}
```

### Line & Edit Script

Each `LineScript` entry represents an operation between the original and modified text. It contains the corresponding original and modified `Line` objects, an operation and, when tokenization is enabled for a changed line, an optional token-level `EditScript`. A missing line is represented by `null`.

An `EditScript` contains the original and modified token arrays together with the operations describing their differences:

| Type | Meaning |
|---|---|
| `equal` | Matching ranges on both sides. |
| `insert` | A range exists only in the modified text. |
| `delete` | A range exists only in the original text. |
| `change` | A line was replaced by another line. |

`Operation` comprises `equal`, `insert` and `delete`. `LineOperation` extends these types with `change`, which is used in the line-level script.

Operation ranges use the following structure:

```ts
interface Range {
  readonly start: number;
  readonly length: number;
}
```

The `start` property specifies a zero-based index in the corresponding sequence. `length` specifies the number of elements in the range. Insertions and deletions have a zero-length range on the side without content.

### Lines

`LineParser` splits text into `Line` objects:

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

`Hunk` groups changes together with their surrounding context:

```ts
interface HunkOptions {
  context?: number | 'all';
}
```

The default context is three lines. A numeric value specifies the number of unchanged lines surrounding each change. `'all'` includes the complete script. Changes with overlapping or adjacent context are merged into a single hunk.

`Hunk.create(result)` returns an array of `HunkData` objects. Each hunk contains the original and modified ranges, a `HunkHeader` and the corresponding `LineScript` entries.

`Magnitude` calculates metrics for an individual hunk. Its constructor accepts a `HunkData` object or `null` and provides the following methods:

- `absolute(options)` – Returns the absolute value of a metric.
- `relative(options)` – Returns the metric relative to a specified base.
- `percentage(options)` – Returns the metric as a percentage.
- `boxes(options)` – Returns a compact distribution of insertions, deletions and changes.

The shared `MagnitudeOptions` interface defines the metric and reference base:

```ts
interface MagnitudeOptions {
  metric?: keyof MetricStats;
  base?: 'original' | 'modified' | 'combined' | 'maximum' | number;
}
```

The default metric is `changed`, and the default base is `original`. A numeric value can be used as a custom base.

`MagnitudePercentageOptions` extends the shared options with `precision` (default `1`). `MagnitudeBoxesOptions` adds `total` (default `5`) and `change` (default `false`).

The box result contains insertion and deletion totals, the total number of boxes and four segments: `insert`, `delete`, `change` and `empty`. When `change` is `false`, replacements contribute to both insertion and deletion segments. When enabled, replacements are represented separately in the `change` segment.


## Analysis

The analysis components operate on a `Result` and provide statistics, similarity scores, change distributions and visual representations.

### Analyzer

`Analyzer` provides independent methods for inspecting different aspects of a comparison:

| Method | Return type | Description |
|---|---|---|
| `lines()` | `MetricStats` | Line counts and change rates. |
| `characters()` | `CharacterStats` | Character counts in UTF-16 code units, Unicode code points and UTF-8 bytes. |
| `tokens()` | `TokenStats` | Token counts, changed-line coverage and token change blocks. |
| `operations()` | `OperationStats` | Operation totals and change-block classifications. |
| `blocks()` | `Block[]` | Contiguous groups of changed operations. |
| `patterns()` | `PatternStats` | Operation runs, transitions and recurring sequences. |
| `distribution()` | `DistributionStats` | Spatial distribution and concentration of changes. |


#### MetricStats

`MetricStats` provides `original`, `modified`, `equal`, `inserted`, `deleted` and `changed` counts, together with the following metrics:

- `delta`: Difference between modified and original counts.
- `changeRate`: Overall proportion of changed content.
- `insertionRate` and `deletionRate`: Relative insertion and deletion rates.
- `retentionRate`: Proportion of the original content retained.
- `growthRate` and `sizeRatio`: Relative size change and size ratio. Both are `null` when the original size is zero.

#### CharacterStats

`CharacterStats` contains a `CharacterMetric` for each counting method. Each metric separates equal, inserted, deleted and changed characters on both sides.

#### TokenStats

`TokenStats` reports token counts, changed token blocks, largest and average block sizes, changed-line coverage and change rates. Token statistics only include lines for which token-level edits were generated.

#### OperationStats

`OperationStats` provides counts for equal, insert, delete and change operations. It also distinguishes insertion-only, deletion-only, replacement, change-only and mixed blocks.


#### Block

A `Block` represents a contiguous group of operations and contains the original and modified ranges, insertion, deletion and change counts, its `type`, `size` and `churn`. The supported block types are `insert`, `delete`, `replace`, `change` and `mixed`.

#### PatternStats

`PatternStats` describes consecutive operation runs, transitions between operation types, recurring sequences of two or three operations and per-type run magnitudes.

#### DistributionStats

`DistributionStats` describes the spatial distribution of changes. It provides affected ranges, density, coverage and gap statistics for both sides, as well as block statistics grouped by type and overall change concentration.

### Similarity

`Similarity` calculates similarity scores from a `Result`:

```ts
interface SimilarityOptions {
  mode?: 'retention' | 'similarity' | 'combined';
  weighting?: 'lines' | 'characters';
  locale?: string;
}
```

The available modes define different scoring methods:

- `retention`: Measures the proportion of original content retained.
- `similarity`: Measures common content relative to the larger side.
- `combined`: Combines retention and similarity by averaging both scores.

Weighting defaults to `characters`. The `lines` mode assigns equal weight to each line. Character weighting uses Unicode grapheme lengths and supports an optional locale.

`get()` returns the overall score between `0` and `1`, or `null` when a required token-level comparison is unavailable. `lines()` returns a `SimilarityLine[]` containing the per-line scores, line indices, operation type, original and modified lengths, and common length.

### Heatmap

`Heatmap` maps changes to a two-dimensional grid. The `create(result)` method generates a `HeatmapData` object using the following options:

```ts
interface HeatmapOptions {
  x?: number | 'auto';
  y?: number | 'auto';
  filter?: 'all' | 'insert' | 'delete' | 'change';
}
```

Both dimensions default to `'auto'`. The filter defaults to `'all'`.

`HeatmapData` contains `width`, `height` and a flat `cells` array. Each `HeatmapCell` provides its grid coordinates, `intensity`, total `activity` and separate insertion, deletion and change weights.

Intensity ranges from `-1` (deletion) to `+1` (insertion). Change activity contributes to total activity but not to signed intensity. The maximum grid size is one million cells.


## Formatters

Formatters transform a `Result` into presentation-independent data structures. Three formats are available:

| Class | Identifier | Return Type | Description
|---|---|---|---|
| `Inline` | `inline` | `InlineData` | Sequential list of lines with combined changes. |
| `SideBySide` | `sideBySide` | `SideBySideData` | Rows containing the original and modified lines independently. |
| `Unified` | `unified` | `UnifiedData` | Change hunks with headers and optional magnitude metrics. |

All formats support `FormatterOptions`:

```ts
interface FormatterOptions extends HunkOptions {
  granularity?: 'line' | 'token';
}
```

Granularity defaults to `line`. Token granularity uses token-level edit scripts for changed lines. If tokenization is disabled, changed lines remain represented as line-level changes.

`UnifiedOptions` extends `FormatterOptions` with optional magnitude calculations:

```ts
interface UnifiedOptions extends FormatterOptions {
  magnitude?: {
    absolute?: MagnitudeOptions;
    relative?: MagnitudeOptions;
    percentage?: MagnitudePercentageOptions;
    boxes?: MagnitudeBoxesOptions;
  };
}
```

The resulting data structures depend on the selected format:

- `InlineData` contains `granularity` and `lines`.
- `SideBySideData` contains `granularity` and `rows`. Each row contains an original and modified `InlineLine`, either of which may be `null`.
- `UnifiedData` contains `granularity` and `hunks`. Each hunk includes its ranges, header, formatted lines and configured magnitude results.

An `InlineLine` contains a line number, an array of tokens and line-ending information. Each `InlineToken` has a `type` (`equal`, `insert` or `delete`) and a `value`. `InlineEnding` preserves the original and modified line endings, including `null` when a side is absent.

The `Formatter<O>` interface defines the common contract for custom formatters:

```ts
interface Formatter< O > {
  format ( result: Result ) : O;
}
```


## Renderers

Renderers convert formatter data into an output representation. The built-in renderer types are `ansi`, `ascii` and `html`.

`Output` provides the following rendering methods. Each accepts optional `RenderOptions<string>`:

- `ansi(options?)`
- `ascii(options?)`
- `html(options?)`
- `render(type, options?)`
- `custom(RendererClass, options?)`
- `json()`

The rendering methods return a structured render result rather than a plain string. Each result provides `out()` for the complete output and generators for accessing individual rendered elements.

| Format | Complete output | Element generator |
|---|---|---|
| Inline | `out()` | `lines()` |
| Side-by-side | `out()` | `rows()` |
| Unified | `out()` | `hunks()` |

The generated elements are callable functions and expose additional rendering functions or generators where applicable. Line elements can provide `tokens()`, side-by-side rows expose `original` and `modified`, and unified hunks provide `header()`, `magnitude()` and `lines()`.

### Render Options

`RenderOptions<O>` provides callbacks for customizing individual rendering stages. Each callback returns a value of the configured output type `O`.

| Callback | Purpose |
|---|---|
| `token(value, type)` | Renders an individual token. |
| `lineNumber(number, width, side)` | Renders a line number. |
| `ending(ending, side)` | Renders line-ending information. |
| `line(number, tokens, ending, token, width, side)` | Combines the elements of a line. |
| `lines(lines)` | Combines inline lines. |
| `row(original, modified)` | Combines the two sides of a side-by-side row. |
| `rows(rows)` | Combines side-by-side rows. |
| `header(header)` | Renders a unified hunk header. |
| `magnitude(magnitude)` | Renders hunk magnitude data. |
| `hunk(header, lines, magnitude)` | Combines a unified hunk. |
| `hunks(hunks)` | Combines unified hunks. |

`FormatSide` identifies `inline`, `original` or `modified`. The `line` callback receives already-rendered line numbers and ending information. Its `token` parameter indicates whether the supplied token values are rendered outputs or plain strings.

### Custom Renderers

Custom renderers implement the `Renderer<O>` interface and accept optional `RenderOptions<O>` in their constructor:

```ts
interface Renderer< O > {
  render < T extends FormatterData > ( data: T ) : RenderOutput< O, T >;
}
```

`RenderOutput` maps the formatter data type to its corresponding structured render result: `InlineRender`, `SideBySideRender` or `UnifiedRender`. This preserves format-specific element access and return types.

Custom renderer classes can be supplied to `Output.custom()`. The built-in renderers provide implementation references for the callback-based rendering pipeline.


## High-level API

`Diff` provides the high-level interface for text comparison. Its constructor performs the comparison immediately and stores the original inputs and resulting edit script.

```ts
const diff = new Diff( original, modified, options );
```

The instance exposes three readonly properties:

- `original`: Original input string.
- `modified`: Modified input string.
- `result`: The generated `Result`, including the line-level edit script.

### Configuration

`DiffOptions<T>` combines the configuration of the individual components:

| Option | Description |
|---|---|
| `engine` | Comparison algorithms, comparators and tokenizers. |
| `format` | Default formatter options, including granularity and unified magnitude settings. |
| `render` | Default callbacks for built-in renderers. |
| `hunk` | Default hunk context. |
| `similarity` | Default similarity settings. |
| `heatmap` | Default heatmap settings. |

The `engine` option accepts the following configuration:

- `algorithm`: Line comparison algorithm.
- `comparator`: Line comparator.
- `tokenizer`: Tokenizer for changed lines.
- `tokenAlgorithm`: Optional algorithm for token comparison.
- `tokenComparator`: Optional comparator for token comparison.

Algorithms can be specified by built-in identifier, instance or constructor. Comparators accept built-in identifiers, comparator instances or configuration objects containing `type` and optional `options`. Tokenizers accept built-in identifiers, instances, constructors or configuration objects. Custom tokenizers use the `custom` type with `CustomTokenizerOptions`.

### Instance Methods

The `Diff` instance provides access to the analysis and formatting components:

| Method | Return type | Description |
|---|---|---|
| `hunks(options?)` | `HunkData[]` | Creates hunks from the edit script. |
| `analyze()` | `Analyzer` | Creates an analyzer for the comparison result. |
| `similarity(options?)` | `Similarity` | Creates a configured similarity calculator. |
| `heatmap(options?)` | `HeatmapData` | Generates heatmap data. |
| `inline(options?)` | `Output<InlineData>` | Formats inline output. |
| `sideBySide(options?)` | `Output<SideBySideData>` | Formats side-by-side output. |
| `unified(options?)` | `Output<UnifiedData>` | Formats unified output. |
| `format(type, options?)` | `Output` | Selects a formatter by identifier. |

The `format()` method accepts `inline`, `sideBySide` or `unified`. Its return type depends on the selected format.

Per-call options override the corresponding instance defaults. This applies to hunk creation, similarity calculation, heatmap generation and formatting. The renderer defaults supplied through `render` are passed to the resulting `Output` instance and can be overridden by the built-in rendering methods.

### Convenience Functions

`diff()` provides a functional alternative to constructing a `Diff` instance directly:

```ts
const comparison = diff( original, modified, options );
```

It accepts the same inputs and options as the `Diff` constructor and returns a `Diff` instance.

`factory()` creates a reusable comparison function with shared configuration:

```ts
const compare = factory( {
  engine: { tokenizer: 'word' },
  format: { granularity: 'token' }
} );

const comparison = compare( original, modified );
```

The returned function accepts the two input strings and creates a new `Diff` instance for each comparison. The configured options are reused across calls.


## Public Exports

The package entry point provides named runtime exports for all public components:

- **Core:** `Diff`, `diff`, `factory`, `Engine`, `Output`, `Analyzer`, `LineParser`.
- **Analysis:** `Hunk`, `Magnitude`, `Similarity`, `Heatmap`.
- **Algorithms:** `Myers`, `LCS`, `HuntSzymanski`, `Patience`, `Histogram`.
- **Comparators:** `COMPARATORS`, `createComparator`.
- **Tokenizers:** `Word`, `Character`, `Custom`.
- **Renderers:** `ANSI`, `ASCII`, `HTML`.

The TypeScript interfaces and types are also exported from the package entry point. They cover the public APIs for algorithms, analysis, comparators, configuration, engine results, formatters, groups, heatmaps, hunks, lines, magnitude, operations, renderers, similarity and tokenizers.

### Default Export

`diffJs` is available as both a named export and the default export. It is the `Diff` class constructor extended with the other runtime exports as static properties.

```ts
import diffJs, { Diff, diff } from '@komed3/diff.js';

const comparison = new diffJs( original, modified );
const result = diff( original, modified );

const engine = new diffJs.Engine();
```

Named imports provide direct access to individual components. The default export provides access through the `diffJs` namespace and can also be used directly as the `Diff` constructor.


## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.  
© Copyright 2026 Paul Köhler (komed3).
