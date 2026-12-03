import type {
  FormatterData, InlineData, InlineLine, InlineToken, SideBySideData,
  SideBySideRow, SkipRange, UnifiedData, UnifiedHunk
} from './formatter';


export type RenderType = 'ansi' | 'ascii' | 'html';
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type RenderFn< O, T = {} > = ( () => O ) & T;
export type Render< O, T > = { out: RenderFn< O > } & T;
export type RenderTemplate< C, O, T = {} > = ( ctx: C & T ) => O;

export type RenderContextSource< T extends FormatterData > = T & {
  readonly lines?: readonly ( InlineLine | SkipRange )[];
  readonly rows?: readonly ( SkipRange | SideBySideRow )[];
  readonly hunks?: readonly UnifiedHunk[];
};

export type RenderContext< T extends FormatterData > = T & {
  readonly maxLineLength: number;
  readonly maxLineNumberWidth: number;
  readonly lineCount: number;
};

export type RenderInlineContext< T extends FormatterData > = RenderContext< T > & InlineData;
export type RenderSideBySideContext< T extends FormatterData > = RenderContext< T > & SideBySideData;
export type RenderUnifiedContext< T extends FormatterData > = RenderContext< T > & UnifiedData;

export type RenderLineContext< T extends FormatterData > = RenderContext< T > & {
  readonly line: InlineLine;
  readonly lineIndex: number;
};

export type RenderTokenContext< T extends FormatterData > = RenderLineContext< T > & {
  readonly token: InlineToken;
  readonly tokenIndex: number;
};

export type RenderSkipContext< T extends FormatterData > = RenderContext< T > & {
  readonly skip: SkipRange;
};

export type RenderRowContext< T extends FormatterData > = RenderContext< T > & {
  readonly row: SideBySideRow;
  readonly rowIndex: number;
};

export type RenderHunkContext< T extends FormatterData > = RenderContext< T > & {
  readonly hunk: UnifiedHunk;
  readonly hunkIndex: number;
};

export interface RenderTemplates< T extends FormatterData, O > {
  token?: RenderTemplate< RenderTokenContext< T >, O >;
  lineNumber?: RenderTemplate< RenderLineContext< T >, O >;
  ending?: RenderTemplate< RenderLineContext< T >, O >;
  line?: RenderTemplate< RenderLineContext< T >, O, { number: O, tokens: O[], ending: O } >;
  skip?: RenderTemplate< RenderSkipContext< T >, O >;

  lines?: RenderTemplate< RenderContext< T >, O, { lines: O[] } >;

  row?: RenderTemplate< RenderRowContext< T >, O, { original: O | null, modified: O | null } >;
  rows?: RenderTemplate< RenderContext< T >, O, { rows: O[] } >;

  header?: RenderTemplate< RenderHunkContext< T >, O >;
  magnitude?: RenderTemplate< RenderHunkContext< T >, O >;
  hunk?: RenderTemplate< RenderHunkContext< T >, O, { header: O, magnitude: O, lines: O[] } >;
  hunks?: RenderTemplate< RenderContext< T >, O, { hunks: O[] } >;
}

export type RenderOptions< T extends FormatterData = FormatterData, O = string, C = {} > = RenderTemplates< T, O > & C;
export type CustomRender< T extends FormatterData = FormatterData, O = string, C = {} > = new ( options?: RenderOptions< T, O, C > ) => Renderer< O, T >;
export type BaseRenderContext = RenderContext< FormatterData >;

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

export type RenderOutput< O, T extends FormatterData > =
  T extends InlineData ? InlineRender< O >
    : T extends SideBySideData ? SideBySideRender< O >
      : T extends UnifiedData ? UnifiedRender< O >
        : never;

export interface Renderer< O, T extends FormatterData = FormatterData > {
  render ( data: T ) : RenderOutput< O, T >;

  render ( data: InlineData ) : InlineRender< O >;
  render ( data: SideBySideData ) : SideBySideRender< O >;
  render ( data: UnifiedData ) : UnifiedRender< O >;
}
