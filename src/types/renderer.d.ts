import type { FormatterData, InlineData, SideBySideData, UnifiedData, UnifiedHunkMagnitude } from './formatter';
import type { HunkHeader } from './hunk';


export type RenderOperation = 'equal' | 'insert' | 'delete';
export type RenderSide = 'inline' | 'original' | 'modified';
export type RenderFormat = 'inline' | 'sideBySide' | 'unified';

export type RenderFn< O > = () => O;
export type BaseRender< O, T = {} > = RenderFn< O > & T;

export type TokenRender< O > = BaseRender< O >;

export type LineRender< O > = BaseRender< O, {
  tokens () : Generator< TokenRender< O >, void, never >;
} >;

export type InlineRender< O > = BaseRender< O, {
  lines () : Generator< LineRender< O >, void, never >;
} >;

export type SideBySideRowRender< O > = BaseRender< O, {
  original: LineRender< O > | null;
  modified: LineRender< O > | null;
} >;

export type SideBySideRender< O > = BaseRender< O, {
  rows () : Generator< SideBySideRowRender< O >, void, never >;
} >;

export type UnifiedHunkRender< O > = BaseRender< O, {
  header: RenderFn< O >;
  magnitude: RenderFn< O >;
  lines () : Generator< LineRender< O >, void, never >;
} >;

export type UnifiedRender< O > = BaseRender< O, {
  hunks () : Generator< UnifiedHunkRender< O >, void, never >;
} >;

export interface RenderOptions< O > {
  token?: ( value: string, type: RenderOperation ) => O;
  lineNumber?: ( number: number, side: RenderSide, operation?: RenderOperation ) => O;
  line?: ( number: O, tokens: O[], side: RenderSide, operation?: RenderOperation ) => O;

  lines?: ( lines: O[] ) => O;

  row?: ( original: O, modified: O ) => O;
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
        : never

export interface Renderer< O > {
  render < D extends FormatterData > ( data: D ) : RenderOutput< O, D >;
}
