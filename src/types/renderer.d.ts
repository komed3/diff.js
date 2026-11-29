import type { FormatterData, InlineData, SideBySideData, UnifiedData, UnifiedHunkMagnitude } from './formatter';
import type { HunkHeader } from './hunk';


export type RenderSide = 'inline' | 'original' | 'modified';
export type RenderFormat = 'inline' | 'sideBySide' | 'unified';

export type RenderFn< O > = () => O;
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type Renderable< O, T = {} > = RenderFn< O > & T;

export type TokenRender< O > = Renderable< O >;

export type LineRender< O > = Renderable< O, {
  tokens: RenderGenerator< TokenRender< O > >;
} >;

export type InlineRender< O > = Renderable< O, {
  lines: RenderGenerator< LineRender< O > >;
} >;

export type SideBySideRowRender< O > = Renderable< O, {
  original: LineRender< O > | null;
  modified: LineRender< O > | null;
} >;

export type SideBySideRender< O > = Renderable< O, {
  rows: RenderGenerator< SideBySideRowRender< O > >;
} >;

export type UnifiedHunkRender< O > = Renderable< O, {
  header: RenderFn< O >;
  magnitude: RenderFn< O >;
  lines: RenderGenerator< LineRender< O > >;
} >;

export type UnifiedRender< O > = Renderable< O, {
  hunks: RenderGenerator< UnifiedHunkRender< O > >;
} >;

export interface RenderOptions< O > {
  token?: ( value: string, type: 'equal' | 'insert' | 'delete' ) => O;
  lineNumber?: ( number: number, side: RenderSide ) => O;
  line?: ( number: O, tokens: O[], side: RenderSide ) => O;

  lines?: ( lines: O[] ) => O;

  row?: ( original: O | null, modified: O | null ) => O;
  rows?: ( rows: O[] ) => O;

  header?: ( header: HunkHeader ) => O;
  magnitude?: ( magnitude: UnifiedHunkMagnitude ) => O;
  hunk?: ( header: O, lines: O[], magnitude: O ) => O;
  hunks?: ( hunks: O[] ) => O;
}

export type RenderOutput< O, D extends FormatterData > =
  D extends InlineData ? InlineRender< O >
    : D extends SideBySideData ? SideBySideRender< O >
      : D extends UnifiedData ? UnifiedRender< O >
        : never;

export interface Renderer< O > {
  render < D extends FormatterData > ( data: D ) : RenderOutput< O, D >;
}
