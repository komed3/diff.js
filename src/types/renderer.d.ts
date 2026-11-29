import type { FormatterData, InlineData, SideBySideData, UnifiedData, UnifiedHunkMagnitude } from './formatter';
import type { HunkHeader } from './hunk';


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

export interface Renderer< O > {
  render < D extends FormatterData > ( data: D )
    : D extends InlineData ? InlineRender< O >
    : D extends SideBySideData ? SideBySideRender< O >
    : D extends UnifiedData ? UnifiedRender< O >
    : never;
}

export interface RenderOptions< O > {
  token?: { [ K in ( 'insert' | 'delete' | 'equal' ) ]?: ( value: string ) => O };
  lineNumber?: ( number: number ) => O;
  line?: ( number: O, tokens: O[] ) => O;
}

export interface InlineOptions< O > extends RenderOptions< O > {
  document?: ( lines: O[] ) => O;
}

export interface SideBySideOptions< O > extends RenderOptions< O > {
  row?: ( original: O, modified: O ) => O;
  document?: ( rows: O[] ) => O;
}

export interface UnifiedRenderOptions< O > extends RenderOptions< O > {
  header?: ( header: HunkHeader ) => O;
  magnitude?: ( magnitude: UnifiedHunkMagnitude ) => O;
  hunk?: ( header: O, lines: O[], magnitude: O ) => O;
  document?: ( hunks: O[] ) => O;
}
