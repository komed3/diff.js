import type { InlineData, SideBySideData, UnifiedData } from '../types/formatter';
import type { InlineRender, Renderer, RenderOptions, RenderOutput, RenderSource, SideBySideRender, UnifiedRender } from '../types/renderer';


export class Base< O > implements Renderer< O > {
  protected readonly options: Required< RenderOptions< O > >;

  protected signed ( value: number | null ) : string {
    return value === null ? '' : `${ value > 0 ? '+' : value < 0 ? '' : '±' }${ value }`;
  }

  protected endingLabel ( ending: string ) : string {
    return { '': 'EOF', '\n': 'LF', '\r\n': 'CRLF', '\r': 'CR', '\u2028': 'LS', '\u2029': 'PS' }[ ending ] ?? 'UNK';
  }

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
