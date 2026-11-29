import type { FormatterData, InlineData, SideBySideData } from './formatter';


type BaseRender< O, T = {} > = ( () => O ) & T;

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
  rows: Generator< SideBySideRowRender< O >, void, never >;
} >;

export interface Renderer< O > {
  render < D extends FormatterData > ( data: D )
    : D extends InlineData ? InlineRender< O >
    : D extends SideBySideData ? SideBySideRender< O >
    : never;
}
