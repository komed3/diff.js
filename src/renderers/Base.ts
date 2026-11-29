import type { FormatSide, FormatterData, InlineData, InlineLine, InlineToken } from '../types/formatter';
import type { InlineRender, LineRender, Renderer, RenderGenerator, RenderOptions, RenderOutput, TokenRender } from '../types/renderer';


export class Base< O > implements Renderer< O > {
  protected readonly options: Required< RenderOptions< O > >;

  private renderToken ( { value, type }: InlineToken ) : TokenRender< O > {
    return () => this.options.token( value, type );
  }

  private renderTokens ( tokens: readonly InlineToken[] ) : RenderGenerator< TokenRender< O > > {
    const render = this.renderToken.bind( this );
    return function* () { for ( const token of tokens ) yield render( token ) };
  }

  private renderLine ( { number, tokens }: InlineLine, side: FormatSide = 'inline' ) : LineRender< O > {
    const render = this.renderTokens( tokens );

    return Object.assign( () => this.options.line(
      this.options.lineNumber( number, side ), Array.from( render(), token => token() ), side
    ), { tokens: render } );
  }

  private renderLines ( lines: readonly InlineLine[], side: FormatSide = 'inline' ) : RenderGenerator< LineRender< O > > {
    const render = this.renderLine.bind( this );
    return function* () { for ( const line of lines ) yield render( line, side ) };
  }

  private renderInline ( { lines }: InlineData ) : InlineRender< O > {
    const render = this.renderLines( lines );
    return Object.assign( () => this.options.lines( Array.from( render(), line => line() ) ), { lines: render } );
  }

  public constructor ( options: RenderOptions< O >, defaultOptions: Required< RenderOptions< O > > ) {
    this.options = { ...defaultOptions, ...options };
  }

  public render < D extends FormatterData > ( data: D ) : RenderOutput< O, D > {
    return {} as any;
  }
}
