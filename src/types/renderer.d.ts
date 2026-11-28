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

export interface SideBySideRowRender< O, P = void > {
  render: RenderFunction< O, P >;
  original: InlineLineRender< O, P > | null;
  modified: InlineLineRender< O, P > | null;
}

export interface SideBySideRender< O, P = void > {
  rows: RenderGenerator< SideBySideRowRender< O, P > >;
  all: () => O;
}

export interface UnifiedHunkRender< O, P = void > {
  render: RenderFunction< O, P >;
  header: RenderFunction< O, P >;
  lines: RenderGenerator< InlineLineRender< O, P > >;
  magnitude: RenderFunction< O, P >;
}

export interface UnifiedRender< O, P = void > {
  hunks: RenderGenerator< UnifiedHunkRender< O, P > >;
  all: () => O;
}

export type RenderData< O, P = void > =
  | InlineRender< O, P >
  | SideBySideRender< O, P >
  | UnifiedRender< O, P >;

export interface Renderer< O, P = void > {
  render () : RenderData< O, P >;
}
