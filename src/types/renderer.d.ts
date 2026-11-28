export interface RenderOptions {}

export type RenderFunction< O, N extends object = {} > = ( ( options?: unknown ) => O ) & N;

export type RenderGenerator< F > = () => Generator< F, void, unknown >;

export interface InlineTokenRender< O > {
  tokens: RenderGenerator< RenderFunction< O > >;
}

export interface InlineLineRender< O > extends InlineTokenRender< O > {
  render: RenderFunction< O >;
}

export interface InlineRender< O > {
  lines: RenderGenerator< InlineLineRender< O > >;
  all: () => O;
}

export interface SideBySideRowRender< O > {
  render: RenderFunction< O >;
  original: InlineLineRender< O > | null;
  modified: InlineLineRender< O > | null;
}

export interface SideBySideRender< O > {
  rows: RenderGenerator< SideBySideRowRender< O > >;
  all: () => O;
}

export interface UnifiedHunkRender< O > {
  render: RenderFunction< O >;
  header: RenderFunction< O >;
  lines: RenderGenerator< InlineLineRender< O > >;
  magnitude: RenderFunction< O >;
}

export interface UnifiedRender< O > {
  hunks: RenderGenerator< UnifiedHunkRender< O > >;
  all: () => O;
}

export type RenderData< O > =
  | InlineRender< O >
  | SideBySideRender< O >
  | UnifiedRender< O >;

export interface Renderer< O > {
  render ( data: unknown ) : RenderData< O >;
}
