import type { InlineData, InlineLine, SideBySideData, SkipRange, UnifiedData } from '../types/formatter';
import type {
  InlineRender, LineRender, RenderContext, Renderer, RenderGenerator,
  RenderLineContext, RenderOptions, RenderOutput, RenderSkipContext, RenderSource, RenderTokenContext,
  SideBySideRender, SkipRender, TokenRender, UnifiedRender
} from '../types/renderer';


export class Base< O > implements Renderer< O > {
  protected readonly options: Required< RenderOptions< O > >;

  protected signed ( value: number | null ) : string {
    return value === null ? '' : `${ value > 0 ? '+' : value < 0 ? '' : '±' }${ value }`;
  }

  protected endingLabel ( ending: string ) : string {
    return { '': 'EOF', '\n': 'LF', '\r\n': 'CRLF', '\r': 'CR', '\u2028': 'LS', '\u2029': 'PS' }[ ending ] ?? 'UNK';
  }

  private context ( data: RenderSource ) : RenderContext {
    const lines = 'lines' in data ? data.lines.filter( ( line ): line is InlineLine => 'number' in line )
      : 'rows' in data ? data.rows.flatMap( ( { original, modified } ) => [ original, modified ]
        .filter( ( line ): line is InlineLine => !! line && 'number' in line ) )
      : data.hunks.flatMap( ( { lines } ) => lines );

    return { data,
      maxLineLength: Math.max( 0, ...lines.map( ( { tokens } ) => tokens.reduce( ( n, { value } ) => n + value.length, 0 ) ) ),
      maxLineNumberWidth: String( Math.max( 0, ...lines.map( ( { number } ) => number ) ) ).length,
      lineCount: lines.length
    };
  }

  private renderToken ( ctx: RenderTokenContext ) : TokenRender< O > {
    return () => this.options.token( ctx );
  }

  private renderTokens ( ctx: RenderLineContext ) : RenderGenerator< TokenRender< O > > {
    const render = this.renderToken.bind( this ), tokens = ctx.line.tokens;
    return function* () { for ( let i = 0; i < tokens.length; i++ ) yield render( { ...ctx, token: tokens[ i ], tokenIndex: i } ) };
  }

  private renderLine ( ctx: RenderLineContext ) : LineRender< O > {
    const number = this.options.lineNumber( ctx ), ending = this.options.ending( ctx );
    const tokens = ctx.data.granularity === 'token' ? Array.from( this.renderTokens( ctx )(), render => render() )
      : ctx.line.tokens.map( ( { value } ) => value ) as O[];

    return Object.assign(
      () => this.options.line( { ...ctx, number, tokens, ending } ),
      ctx.data.granularity === 'token' ? { tokens: this.renderTokens( ctx ) } : {}
    );
  }

  private renderSkip ( ctx: RenderSkipContext ) : SkipRender< O > {
    return () => this.options.skip( ctx );
  }

  private renderLines ( ctx: RenderContext, lines: readonly InlineLine[] ) : RenderGenerator< LineRender< O > > {
    const render = this.renderLine.bind( this );
    return function* () { for ( let i = 0; i < lines.length; i++ ) yield render( { ...ctx, line: lines[ i ], lineIndex: i } ) };
  }

  private renderInlineLines (
    ctx: RenderContext, lines: readonly ( InlineLine | SkipRange )[]
  ) : RenderGenerator< LineRender< O > | SkipRender< O > > {
    const renderLine = this.renderLine.bind( this ), renderSkip = this.renderSkip.bind( this );

    return function* () { for ( let i = 0; i < lines.length; i++ ) {
      const line = lines[ i ];
      yield 'number' in line ? renderLine( { ...ctx, line, lineIndex: i } ) : renderSkip( { ...ctx, skip: line } );
    } };
  }

  private renderInline ( ctx: RenderContext ) : InlineRender< O > {
    const lines = this.renderInlineLines( ctx, ( ctx.data as InlineData ).lines );
    return { out: () => this.options.lines( { ...ctx, lines: Array.from( lines(), render => render() ) } ), lines };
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
