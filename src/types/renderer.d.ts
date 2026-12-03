import type { FormatSide, FormatterData, InlineData, InlineEnding, SideBySideData, UnifiedData, UnifiedHunkMagnitude } from './formatter';
import type { HunkHeader } from './hunk';
import type { OperationType } from './operation';


export type RenderType = 'ansi' | 'ascii' | 'html';
export type CustomRender< O > = new ( options?: RenderOptions< O > ) => Renderer< O >;
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type RenderFn< O, T = {} > = () => O & T;

export type TokenRender< O > = RenderFn< O >;

export type LineRender< O > = RenderFn< O, {
  tokens?: RenderGenerator< TokenRender< O > >;
} >;

export type InlineRender< O > = {
  out: RenderFn< O >;
  lines: RenderGenerator< LineRender< O > >;
};

export type SideBySideRowRender< O > = RenderFn< O, {
  original: LineRender< O > | null;
  modified: LineRender< O > | null;
} >;

export type SideBySideRender< O > = {
  out: RenderFn< O >;
  rows: RenderGenerator< SideBySideRowRender< O > >;
};

export type UnifiedHunkRender< O > = RenderFn< O, {
  header: RenderFn< O >;
  magnitude: RenderFn< O >;
  lines: RenderGenerator< LineRender< O > >;
} >;

export type UnifiedRender< O > = {
  out: RenderFn< O >;
  hunks: RenderGenerator< UnifiedHunkRender< O > >;
};

export interface RenderContext< T extends FormatterData > {
  readonly data: T;
  readonly lineCount: number;
  readonly maxLineLength: number;
  readonly maxLineNumberWidth: number;
  readonly original: {
    lineCount: number;
    maxLineLength: number;
    maxLineNumberWidth: number;
  };
  readonly modified: {
    lineCount: number;
    maxLineLength: number;
    maxLineNumberWidth: number;
  };
}

export interface RenderOptions< O > {
  token?: ( value: string, type: OperationType ) => O;
  lineNumber?: ( number: number, width: number, side: FormatSide ) => O;
  ending?: ( ending: InlineEnding, side: FormatSide ) => O;
  line?: ( number: O, tokens: O[] | string[], ending: O, token: boolean, width: number, side: FormatSide ) => O;

  lines?: ( lines: O[] ) => O;

  row?: ( original: O | null, modified: O | null ) => O;
  rows?: ( rows: O[] ) => O;

  header?: ( header: HunkHeader ) => O;
  magnitude?: ( magnitude: UnifiedHunkMagnitude ) => O;
  hunk?: ( header: O, lines: O[], magnitude: O ) => O;
  hunks?: ( hunks: O[] ) => O;
}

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
