import type { Renderer, RenderOptions } from '../types/renderer';


export class Base< O > implements Renderer< O > {
  protected readonly options: Required< RenderOptions< O > >;

  public constructor ( options: RenderOptions< O >, defaultOptions: Required< RenderOptions< O > > ) {
    this.options = { ...defaultOptions, ...options };
  }
}
