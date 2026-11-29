type BaseRenderer< O, T = {} > = ( () => O ) & T;

export type TokenRender< O > = BaseRenderer< O >;

export type LineRender< O > = BaseRenderer< O, {
  tokens () : Generator< TokenRender< O >, void, unknown >;
} >;

export type InlineRender< O > = BaseRenderer< O, {
  lines () : Generator< LineRender< O > >;
} >;
