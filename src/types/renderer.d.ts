export type RenderFunction< O, P = void > = ( options?: P ) => O;

export type RenderGenerator< O, P = void > = () => Generator< RenderFunction< O, P >, void, unknown >;

export interface InlineRender< O, P = void > {
  lines: RenderGenerator< O, P >;
  tokens: RenderGenerator< O, P >;
  all: RenderFunction< O, P >;
}

export interface Renderer {}
