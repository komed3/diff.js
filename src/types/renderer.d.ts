export type RenderType = 'ansi' | 'ascii' | 'html';
export type CustomRender< O > = new ( options?: RenderOptions< O > ) => Renderer< O >;
export type RenderGenerator< R > = () => Generator< R, void, never >;
export type RenderFn< O, T = {} > = () => O & T;
