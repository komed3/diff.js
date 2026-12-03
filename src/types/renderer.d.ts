import type { InlineData, SideBySideData, UnifiedData } from './formatter';


export type RenderType = 'ansi' | 'ascii' | 'html';
export type RenderSource = InlineData | SideBySideData | UnifiedData;
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type RenderFn< O, T = {} > = ( () => O ) & T;
export type Render< O, T > = { out: RenderFn< O > } & T;
export type RenderTemplate< C, O, T = {} > = ( ctx: C & T ) => O;


export interface RenderContext {
  readonly data: RenderContext;
  readonly maxLineLength: number;
  readonly maxLineNumberWidth: number;
  readonly lineCount: number;
}