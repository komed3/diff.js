import type { FormatterData, InlineData, SideBySideData, UnifiedData } from './formatter';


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
