import type {
  FormatterData, InlineData, InlineLine, InlineToken, SideBySideData,
  SideBySideRow, SkipRange, UnifiedData, UnifiedHunk
} from './formatter';


export type RenderType = 'ansi' | 'ascii' | 'html';
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type RenderFn< O, T = {} > = () => O & T;
export type RenderTemplate< C, O > = ( ctx: C ) => O;

export type RenderContext< T extends FormatterData > = T & {
  readonly maxLineLength: number;
  readonly maxLineNumberWidth: number;
  readonly lineCount: number;
};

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
  token: RenderTemplate< RenderTokenContext< T >, O >;
  lineNumber: RenderTemplate< RenderLineContext< T >, O >;
  ending: RenderTemplate< RenderLineContext< T >, O >;
  line: RenderTemplate< RenderLineContext< T >, O >;
  lines: RenderTemplate< RenderContext< T >, O >;
  skip: RenderTemplate< RenderSkipContext< T >, O >;

  row: RenderTemplate< RenderRowContext< T >, O >;
  rows: RenderTemplate< RenderContext< T >, O >;

  header: RenderTemplate< RenderHunkContext< T >, O >;
  magnitude: RenderTemplate< RenderHunkContext< T >, O >;
  hunk: RenderTemplate< RenderHunkContext< T >, O >;
  hunks: RenderTemplate< RenderContext< T >, O >;
}

export type RenderOptions< T extends FormatterData, O, C = {} > = RenderTemplates< T, O > & C;
export type CustomRender< T extends FormatterData, O, C = {} > = new ( options?: RenderOptions< T, O, C > ) => Renderer< O >;

export type RenderOutput< O, T extends FormatterData > =
  T extends InlineData ? InlineRender< O >
    : T extends SideBySideData ? SideBySideRender< O >
      : T extends UnifiedData ? UnifiedRender< O >
        : never;

export interface Renderer< O > {
  render < T extends FormatterData > ( data: T ) : RenderOutput< O, T >;

  render ( data: InlineData ) : InlineRender< O >;
  render ( data: SideBySideData ) : SideBySideRender< O >;
  render ( data: UnifiedData ) : UnifiedRender< O >;
}
