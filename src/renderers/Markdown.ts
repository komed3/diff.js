import type { RenderData, Renderer, RenderOptions } from '../types/renderer';


export class Markdown implements Renderer< string > {
  public constructor ( {}: RenderOptions ) {}

  public render ( data: unknown ) : RenderData< string > {
    return {} as RenderData< string >;
  }
}
