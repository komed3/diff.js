import type { InlineData, InlineLine, InlineToken, SideBySideData, SideBySideRow, SkipRange, UnifiedData, UnifiedHunk } from './formatter';


export type RenderType = 'ansi' | 'ascii' | 'html';
export type RenderSource = InlineData | SideBySideData | UnifiedData;
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type RenderFn< O, T = {} > = ( () => O ) & T;
export type Render< O, T > = { out: RenderFn< O > } & T;
export type RenderTemplate< C, O, T = {} > = ( ctx: C & T ) => O;


export interface RenderContext {
  readonly data: RenderContext;
  readonly maxLineLength: number;
  readonly maxLineNumberWidth: number;
  readonly lineCount: number;
}

export interface RenderLineContext extends RenderContext {
  readonly line: InlineLine;
  readonly lineIndex: number;
}

export interface RenderTokenContext extends RenderLineContext {
  readonly token: InlineToken;
  readonly tokenIndex: number;
}

export interface RenderSkipContext extends RenderContext {
  readonly skip: SkipRange;
}

export interface RenderRowContext extends RenderContext {
  readonly row: SideBySideRow;
  readonly rowIndex: number;
}

export interface RenderHunkContext extends RenderContext {
  readonly hunk: UnifiedHunk;
  readonly hunkIndex: number;
}

export interface RenderTemplates< O > {
  token?: RenderTemplate< RenderTokenContext, O >;
  lineNumber?: RenderTemplate< RenderLineContext, O >;
  ending?: RenderTemplate< RenderLineContext, O >;
  line?: RenderTemplate< RenderLineContext, O, { number: O, tokens: O[], ending: O } >;
  skip?: RenderTemplate< RenderSkipContext, O >;

  lines?: RenderTemplate< RenderContext, O, { lines: O[] } >;

  row?: RenderTemplate< RenderRowContext, O, { original: O | null, modified: O | null } >;
  rows?: RenderTemplate< RenderContext, O, { rows: O[] } >;

  header?: RenderTemplate< RenderHunkContext, O >;
  magnitude?: RenderTemplate< RenderHunkContext, O >;
  hunk?: RenderTemplate< RenderHunkContext, O, { header: O, magnitude: O, lines: O[] } >;
  hunks?: RenderTemplate< RenderContext, O, { hunks: O[] } >;
}

export type RenderOptions< O, C = {} > = RenderTemplates< O > & C;
export type CustomRender< O, C = {} > = new ( options?: RenderOptions< O, C > ) => Renderer< O >;
