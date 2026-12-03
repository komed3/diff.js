import type { InlineData, SideBySideData, UnifiedData } from '../types/formatter';
import type { InlineRender, Renderer, RenderOptions, RenderOutput, RenderSource, SideBySideRender, UnifiedRender } from '../types/renderer';


export class Base< O > implements Renderer< O > {
  protected readonly options: Required< RenderOptions< O > >;

  public constructor ( options: RenderOptions< O >, defaultOptions: Required< RenderOptions< O > > ) {
    this.options = { ...defaultOptions, ...options };
  }

  public render < T extends RenderSource > ( data: T ) : RenderOutput< O, T >;

  public render ( data: InlineData ) : InlineRender< O >;
  public render ( data: SideBySideData ) : SideBySideRender< O >;
  public render ( data: UnifiedData ) : UnifiedRender< O >;

  public render ( data: RenderSource ) {
    return {} as any;
  }
}
