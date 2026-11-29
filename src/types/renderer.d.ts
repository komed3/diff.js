type BaseRenderer< O, T = {} > = ( () => O ) & T;

export type TokenRender< O > = BaseRenderer< O >;

export type LineRender< O > = BaseRenderer< O, {
  tokens () : Generator< TokenRender< O >, void, never >;
} >;

export type InlineRender< O > = BaseRenderer< O, {
  lines () : Generator< LineRender< O >, void, never >;
} >;
