export type RenderFunction< O, P = void, N extends object = {} > = ( ( options?: P ) => O ) & N;

export type RenderGenerator< F > = () => Generator< F, void, unknown >;

export interface InlineTokenRender< O, P = void > {
  tokens: RenderGenerator< RenderFunction< O, P > >;
}

export interface InlineLineRender< O, P = void > extends InlineTokenRender< O, P > {
  render: RenderFunction< O, P >;
}

export interface InlineRender< O, P = void > {
  lines: RenderGenerator< InlineLineRender< O, P > >;
  all: () => O;
}
