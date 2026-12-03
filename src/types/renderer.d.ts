import type {
  FormatterData, InlineData, InlineLine, InlineToken, SideBySideData,
  SideBySideRow, SkipRange, UnifiedData, UnifiedHunk
} from './formatter';


export type RenderType = 'ansi' | 'ascii' | 'html';
export type CustomRender< O > = new ( options?: RenderOptions< O > ) => Renderer< O >;
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type RenderFn< O, T = {} > = () => O & T;

export type RenderContext< T extends FormatterData > = T & {
  readonly maxLineLength: number;
  readonly maxLineNumberWidth: number;
  readonly lineCount: number;
};

export type RenderLineContext< T extends FormatterData > = RenderContext< T > & {
  readonly line: InlineLine;
  readonly index: number;
};

export type RenderTokenContext< T extends FormatterData > = RenderLineContext< T > & {
  readonly token: InlineToken;
  readonly index: number;
};

export type RenderSkipContext< T extends FormatterData > = RenderContext< T > & {
  readonly skip: SkipRange;
};

export type RenderRowContext< T extends FormatterData > = RenderContext< T > & {
  readonly row: SideBySideRow;
  readonly index: number;
};

export type RenderHunkContext< T extends FormatterData > = RenderContext< T > & {
  readonly hunk: UnifiedHunk;
  readonly index: number;
};

export interface RenderOptions< O > {}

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
