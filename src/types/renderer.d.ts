export type RenderFunction< O, P = void, N extends object = {} > = ( ( options?: P ) => O ) & N;

export type RenderGenerator< F > = () => Generator< F, void, unknown >;