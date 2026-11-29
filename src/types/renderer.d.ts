import type { FormatterData, InlineData, SideBySideData, UnifiedData } from './formatter';


type RenderFn< O > = () => O;
type BaseRender< O, T = {} > = RenderFn< O > & T;

export type TokenRender< O > = BaseRender< O >;

export type LineRender< O > = BaseRender< O, {
  tokens () : Generator< TokenRender< O >, void, never >;
} >;

export type InlineRender< O > = BaseRender< O, {
  lines () : Generator< LineRender< O >, void, never >;
} >;

export interface InlineOptions< O > {
  token?: {
    insert?: ( value: string ) => O;
    delete?: ( value: string ) => O;
    eqal?: ( value: string ) => O;
  };
  lineNumber?: ( number: number ) => O;
  line?: ( number: O, tokens: O[] ) => O;
  render?: ( lines: O[] ) => O;
}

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
