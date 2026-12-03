import type { FormatterData } from './formatter';


export type RenderType = 'ansi' | 'ascii' | 'html';
export type CustomRender< O > = new ( options?: RenderOptions< O > ) => Renderer< O >;
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type RenderFn< O, T = {} > = () => O & T;

export interface RenderSideContext {
  readonly lineCount: number;
  readonly maxLineLength: number;
  readonly maxLineNumberWidth: number;
}

export interface RenderContext< T extends FormatterData > {
  readonly data: T;
  readonly lineCount: number;
  readonly maxLineLength: number;
  readonly maxLineNumberWidth: number;
  readonly original: RenderSideContext;
  readonly modified: RenderSideContext;
}
