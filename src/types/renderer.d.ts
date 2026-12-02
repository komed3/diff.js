import type { FormatSide, FormatterData, InlineData, InlineEnding, SideBySideData, UnifiedData, UnifiedHunkMagnitude } from './formatter';
import type { HunkHeader } from './hunk';
import type { OperationType } from './operation';


export type RenderType = 'ansi' | 'ascii' | 'html';
export type CustomRender< O > = new ( options?: RenderOptions< O > ) => Renderer< O >;
export type RenderFn< O > = () => O;
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type Renderable< O, T = {} > = RenderFn< O > & T;

export type TokenRender< O > = Renderable< O >;

export type LineRender< O > = Renderable< O, {
  tokens?: RenderGenerator< TokenRender< O > >;
} >;

export type InlineRender< O > = {
  out: RenderFn< O >;
  lines: RenderGenerator< LineRender< O > >;
};

export type SideBySideRowRender< O > = Renderable< O, {
  original: LineRender< O > | null;
  modified: LineRender< O > | null;
} >;

export type SideBySideRender< O > = {
  out: RenderFn< O >;
  rows: RenderGenerator< SideBySideRowRender< O > >;
};

export type UnifiedHunkRender< O > = Renderable< O, {
  header: RenderFn< O >;
  magnitude: RenderFn< O >;
  lines: RenderGenerator< LineRender< O > >;
} >;

export type UnifiedRender< O > = {
  out: RenderFn< O >;
  hunks: RenderGenerator< UnifiedHunkRender< O > >;
};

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
