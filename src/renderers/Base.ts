import type { FormatterData, InlineToken } from '../types/formatter';
import type { Renderer, RenderOptions, RenderOutput, TokenRender } from '../types/renderer';


export class Base< O > implements Renderer< O > {
  protected readonly options: Required< RenderOptions< O > >;

  private renderToken ( { value, type }: InlineToken ) : TokenRender< O > {
    return () => this.options.token( value, type );
  }

  public constructor ( options: RenderOptions< O >, defaultOptions: Required< RenderOptions< O > > ) {
    this.options = { ...defaultOptions, ...options };
  }

  public render < D extends FormatterData > ( data: D ) : RenderOutput< O, D > {
    return {} as any;
  }
}
