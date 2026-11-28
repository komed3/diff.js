export type RenderFunction< O, P = void > = ( options?: P ) => O;

export type RenderGenerator< O, P = void > = () => Generator< RenderFunction< O, P >, void, unknown >;

export interface Renderer {}
