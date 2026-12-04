import type {
  FormatSide, InlineData, InlineLine, InlineToken, SideBySideData,
  SideBySideRow, SkipRange, UnifiedData, UnifiedHunk
} from './formatter';


export type RenderType = 'ansi' | 'ascii' | 'html';
export type RenderSource = InlineData | SideBySideData | UnifiedData;
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type RenderFn< O, T = {} > = ( () => O ) & T;
export type Render< O, T > = { out: RenderFn< O > } & T;
export type RenderTemplate< C, O, T = {} > = ( ctx: C & T ) => O;

export type RenderContextType< T extends RenderSource > =
  T extends InlineData ? 'inline'
    : T extends SideBySideData ? 'sideBySide'
      : T extends UnifiedData ? 'unified'
        : never;

export interface RenderContext< T extends RenderSource = RenderSource > {
  readonly data: T;
  readonly type: RenderContextType< T >;
  readonly maxLineLength: number;
  readonly maxLineNumberWidth: number;
  readonly lineCount: number;
}

export interface RenderLineContext extends RenderContext {
  readonly line: InlineLine;
  readonly lineIndex: number;
  readonly side: FormatSide;
}

export interface RenderTokenContext extends RenderLineContext {
  readonly token: InlineToken;
  readonly tokenIndex: number;
}

export interface RenderSkipContext extends RenderContext {
  readonly skip: SkipRange;
}

export interface RenderRowContext extends RenderContext< SideBySideData > {
  readonly row: SideBySideRow;
  readonly rowIndex: number;
}

export interface RenderHunkContext extends RenderContext< UnifiedData > {
  readonly hunk: UnifiedHunk;
  readonly hunkIndex: number;
}

export interface RenderTemplates< O > {
  token?: RenderTemplate< RenderTokenContext, O >;
  lineNumber?: RenderTemplate< RenderLineContext, O >;
  ending?: RenderTemplate< RenderLineContext, O >;
  line?: RenderTemplate< RenderLineContext, O, { number: O, tokens: O[], ending: O } >;
  skip?: RenderTemplate< RenderSkipContext, O >;

  lines?: RenderTemplate< RenderContext< InlineData >, O, { lines: O[] } >;

  row?: RenderTemplate< RenderRowContext, O, { original: O | null, modified: O | null } >;
  rows?: RenderTemplate< RenderContext< SideBySideData >, O, { rows: O[] } >;

  header?: RenderTemplate< RenderHunkContext, O >;
  magnitude?: RenderTemplate< RenderHunkContext, O >;
  hunk?: RenderTemplate< RenderHunkContext, O, { header: O, magnitude: O, lines: O[] } >;
  hunks?: RenderTemplate< RenderContext< UnifiedData >, O, { hunks: O[] } >;
}

export type TokenRender< O > = RenderFn< O >;

export type LineRender< O > = RenderFn< O, {
  tokens?: RenderGenerator< TokenRender< O > >;
} >;

export type SkipRender< O > = RenderFn< O >;

export type InlineRender< O > = Render< O, {
  lines: RenderGenerator< LineRender< O > | SkipRender< O > >;
} >;

export type SideBySideRowRender< O > = RenderFn< O, {
  original: LineRender< O > | null;
  modified: LineRender< O > | null;
} >;

export type SideBySideRender< O > = Render< O, {
  rows: RenderGenerator< SideBySideRowRender< O > | SkipRender< O > >;
} >;

export type UnifiedHunkRender< O > = RenderFn< O, {
  header: RenderFn< O >;
  magnitude: RenderFn< O >;
  lines: RenderGenerator< LineRender< O > >;
} >;

export type UnifiedRender< O > = Render< O, {
  hunks: RenderGenerator< UnifiedHunkRender< O > >;
} >;

export type RenderOutput< O, T extends RenderSource > =
  T extends InlineData ? InlineRender< O >
    : T extends SideBySideData ? SideBySideRender< O >
      : T extends UnifiedData ? UnifiedRender< O >
        : never;

export interface Renderer< O > {
  render < T extends RenderSource > ( data: T ) : RenderOutput< O, T >;

  render ( data: InlineData ) : InlineRender< O >;
  render ( data: SideBySideData ) : SideBySideRender< O >;
  render ( data: UnifiedData ) : UnifiedRender< O >;
}

export type RenderOptions< O, C = {} > = RenderTemplates< O > & C;
export type CustomRender< O, C = {} > = new ( options?: RenderOptions< O, C > ) => Renderer< O >;
