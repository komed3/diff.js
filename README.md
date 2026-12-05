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
const namedComparison = new Diff( original, modified );

const output = comparison.unified();
console.log( output.ansi().out() );
```

### CommonJS

```js
const diffJs = require( '@komed3/diff.js' ).default;
const { Diff, Myers, Word } = require( '@komed3/diff.js' );

// Default export
const comparison = new diffJs( original, modified );
// Named export
const namedComparison = new Diff( original, modified );

const output = comparison.unified();
console.log( output.ansi().out() );
```

### Browser Bundle

The browser bundle exposes the default export as `diffJs`, including individual modules as static properties.

```html
<script src="https://cdn.jsdelivr.net/npm/@komed3/diff.js@1.0.0/dist/bundle.js"></script>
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

Tokenizers split line content into tokens for fine-grained comparison. Tokenization is optional and is performed for paired changed lines when a tokenizer is configured.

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

### Line & Edit Script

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

The `Hunk` class groups changed lines together with their surrounding context:

```ts
interface HunkOptions {
  context?: number | 'all';
}
```

The default context is three lines. A numeric value specifies the number of unchanged lines included before and after each change. `'all'` includes the complete script. Changes whose context ranges overlap or touch are merged into a single hunk.

`Hunk.create(result)` returns an array of `HunkData` objects. Each hunk contains the original and modified ranges, a `HunkHeader` and the corresponding `LineScript` entries:

```ts
interface HunkData< T extends TokenMeta = {} > {
  readonly original: Range;
  readonly modified: Range;
  readonly header: HunkHeader;
  readonly lines: readonly LineScript< T >[];
}

interface HunkHeader {
  readonly original: Range;
  readonly modified: Range;
}
```

The hunk ranges use zero-based positions. Header ranges adjust the starting positions for display, using one-based line numbers when the corresponding range is non-empty.

`Magnitude` calculates metrics for an individual hunk. Its constructor accepts a `HunkData` object or `null` and provides the following methods:

- `absolute(options)` – Returns the absolute value of a metric.
- `relative(options)` – Returns the metric relative to a specified base.
- `percentage(options)` – Returns the metric as a percentage of the base.
- `boxes(options)` – Returns a compact distribution of insertions, deletions and changes.

Magnitude metrics are based on the character lengths of line content, excluding line endings. Token-level edit scripts are used to distinguish equal, inserted, deleted and changed content within replaced lines.

The shared `MagnitudeOptions` interface defines the metric and reference base:

```ts
interface MagnitudeOptions {
  metric?: keyof MetricStats;
  base?: 'original' | 'modified' | 'combined' | 'maximum' | number;
}
```

The default metric is `changed`, and the default base is `original`. A numeric value can be used as a custom base.

`MagnitudePercentageOptions` extends the shared options with `precision` (default `1`). `MagnitudeBoxesOptions` adds `total` (default `5`) and `change` (default `false`).

The box result contains insertion and deletion totals, the total number of boxes and four segments: `insert`, `delete`, `change` and `empty`.

The `insert` and `delete` totals always include replaced content on both sides. With `change` set to `false`, replacements also contribute to both the insert and delete segments. With `change` set to `true`, replacements are represented separately in the change segment. The remaining boxes are assigned to the empty segment.


## Analysis

The analysis components operate on a `Result` and provide statistics, similarity scores, change distributions and visual representations.

### Analyzer

`Analyzer` provides independent methods for inspecting different aspects of a comparison:

| Method | Return Type | Description |
|---|---|---|
| `lines()` | `MetricStats` | Line counts and change rates. |
| `characters()` | `CharacterStats` | Character counts in UTF-16 code units, Unicode code points and UTF-8 bytes, including line endings. |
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

| Class | Identifier | Return Type | Description |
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

The `context` option controls the number of unchanged lines included around changes. It defaults to `3`. Changes with overlapping or touching context ranges are grouped into the same hunk. Unchanged ranges outside the hunks are represented by `SkipRange` entries. Setting `context` to `'all'` includes the complete script without skipped ranges.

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

- `InlineData` contains `granularity` and `lines`. Each entry is either an `InlineLine` or a `SkipRange`.
- `SideBySideData` contains `granularity` and `rows`. Each row is either a `SideBySideRow` or a `SkipRange`. A `SideBySideRow` contains an original and modified `InlineLine`, either of which may be `null`.
- `UnifiedData` contains `granularity` and `hunks`. Each hunk includes its ranges, header, formatted lines and configured magnitude results.

A `SkipRange` contains the original and modified ranges, either of which may be `null`.

An `InlineLine` contains a line number, operation type, an array of tokens and line-ending information. Each `InlineToken` has a `type` (`equal`, `insert` or `delete`) and a `value`. `InlineEnding` preserves the original and modified line endings, including `null` when a side is absent.

The `Formatter<O>` interface defines the common contract for custom formatters:

```ts
interface Formatter< O extends FormatterData > {
  format ( result: Result ) : O;
}
```


## Renderers

Renderers convert formatter data into an output representation. The built-in renderer types are `ansi`, `ascii` and `html`.

Each render result provides an `out()` function for the complete output and a generator for accessing individual elements:

| Format | Complete Output | Element Generator |
|---|---|---|
| Inline | `out()` | `lines()` |
| Side-by-side | `out()` | `rows()` |
| Unified | `out()` | `hunks()` |

The generators yield callable render functions. These functions produce the output for their respective elements and expose additional functions where applicable:

- **Lines** provide `tokens()` in token granularity.
- **Side-by-side rows** expose `original` and `modified` line render functions, either of which may be `null`.
- **Unified hunks** provide `header()`, `magnitude()` and `lines()`.

The generators allow individual elements to be rendered independently of the complete output.

### Render Options

`RenderOptions<O>` defines callbacks for the individual rendering stages. Each callback receives a context object containing the formatter data, format type and shared rendering metadata. Contexts for individual elements also provide the corresponding line, row, token or hunk information.

| Callback | Purpose |
|---|---|
| `token(ctx)` | Renders an individual token. |
| `lineNumber(ctx)` | Renders a line number. |
| `ending(ctx)` | Renders line-ending information. |
| `line(ctx)` | Combines the line number, tokens and ending. |
| `skip(ctx)` | Renders an omitted range. |
| `lines(ctx)` | Combines inline lines. |
| `row(ctx)` | Combines the original and modified sides of a row. |
| `rows(ctx)` | Combines side-by-side rows. |
| `header(ctx)` | Renders a unified hunk header. |
| `magnitude(ctx)` | Renders hunk magnitude data. |
| `hunk(ctx)` | Combines the header, magnitude and lines of a hunk. |
| `hunks(ctx)` | Combines unified hunks. |

The callbacks are optional. The built-in renderers provide defaults for all stages, which can be selectively overridden.

`FormatSide` identifies `inline`, `original` or `modified`. The rendering context also provides the format type, line count, maximum line length and maximum line-number width.

The `line` callback receives already-rendered line numbers and ending information. Its `tokens` property contains rendered token values in token granularity and plain strings in line granularity.

### Output

The `Output` class provides the following methods for rendering formatter data:

- `ansi(options?)`
- `ascii(options?)`
- `html(options?)`
- `render(type, options?)`
- `custom(RendererClass, options?)`
- `json()`

Rendering methods accept optional `RenderOptions` and return a structured render result. `json()` returns the formatter data as a JSON string.

### Custom Renderers

Custom renderers implement the `Renderer<O>` interface:

```ts
interface Renderer< O > {
  render < T extends RenderSource > ( data: T ) : RenderOutput< O, T >;
}
```

`RenderOutput` maps the formatter data type to its corresponding structured render result: `InlineRender`, `SideBySideRender` or `UnifiedRender`. This preserves format-specific element access and return types.

Custom renderer classes can be supplied to `Output.custom()`. Their constructors accept `RenderOptions<O>` and may define an additional context type for custom callback options.

The built-in `ANSI`, `ASCII` and `HTML` renderers extend `Base`, which provides the shared rendering pipeline. Their default callbacks define the respective output representations.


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
| `engine` | Comparison algorithms, comparators, tokenizers and processors. |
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
- `processors`: Optional sequence of post-processors.

Algorithms can be specified by built-in identifier, instance or constructor. Comparators accept built-in identifiers, comparator instances or configuration objects containing `type` and optional `options`. Tokenizers accept built-in identifiers, instances, constructors or configuration objects. Custom tokenizers use the `custom` type with `CustomTokenizerOptions`.

Processors accept built-in identifiers, instances or constructors. The available built-in processors are `compare`, `normalize` and `defragment`.

The default formatter granularity is `token`. Unified magnitude settings default to an empty configuration, enabling the default magnitude data to be generated.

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

Per-call options are merged with the corresponding instance defaults, with per-call values taking precedence. This applies to hunk creation, similarity calculation, heatmap generation and formatting. The renderer defaults supplied through `render` are passed to the resulting `Output` instance and can be overridden by the built-in rendering methods.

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
- **Algorithm registry:** `ALGORITHMS`.
- **Comparators:** `COMPARATORS`, `createComparator`.
- **Processors:** `Compare`, `Normalize`, `Defragment`, `PROZESSORS`.
- **Tokenizer registry:** `TOKENIZERS`.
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
const algorithm = new diffJs.ALGORITHMS.myers();
```

Named imports provide direct access to individual components. The default export provides access through the `diffJs` namespace and can also be used directly as the `Diff` constructor.


## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.  
© Copyright 2026 Paul Köhler (komed3).
