export type TokenRender< O > = () => O;

export type LineRender< O > = ( () => O ) & {
  tokens () : Generator< TokenRender< O >, void, unknown >;
};
