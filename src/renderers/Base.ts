import type {
  FormatSide, InlineData, InlineLine, InlineToken, SideBySideData,
  SideBySideRow, UnifiedData, UnifiedHunk
} from '../types/formatter';
import type {
  InlineRender, LineRender, Renderer, RenderGenerator, RenderOptions, SideBySideRender,
  SideBySideRowRender, TokenRender, UnifiedHunkRender, UnifiedRender
} from '../types/renderer';


export class Base< O > implements Renderer< O > {
  protected readonly options: Required< RenderOptions< O > >;

  private getWidth ( data: InlineData | SideBySideData | UnifiedData ) : number {
    const lines = 'lines' in data ? data.lines : 'rows' in data
      ? data.rows.flatMap( ( { original: o, modified: m } ) => [ o, m ].filter( l => !! l ) )
      : data.hunks.flatMap( ( { lines } ) => lines );

    return String( Math.max( 0, ...lines.map( ( { number } ) => number ) ) ).length;
  }

  private renderToken ( { value, type }: InlineToken ) : TokenRender< O > {
    return () => this.options.token( value, type );
  }

  private renderTokens ( tokens: readonly InlineToken[] ) : RenderGenerator< TokenRender< O > > {
    const render = this.renderToken.bind( this );
    return function* () { for ( const token of tokens ) yield render( token ) };
  }

  private renderLine ( { number, tokens }: InlineLine, side: FormatSide = 'inline' ) : LineRender< O > {
    const render = this.renderTokens( tokens );

    return Object.assign(
      () => this.options.line( this.options.lineNumber( number, 0, side ), Array.from( render(), token => token() ), side ),
      { tokens: render }
    );
  }

  private renderLines ( lines: readonly InlineLine[], side: FormatSide = 'inline' ) : RenderGenerator< LineRender< O > > {
    const render = this.renderLine.bind( this );
    return function* () { for ( const line of lines ) yield render( line, side ) };
  }

  private renderInline ( { lines }: InlineData ) : InlineRender< O > {
    const render = this.renderLines( lines );

    return Object.assign(
      () => this.options.lines( Array.from( render(), line => line() ) ),
      { lines: render }
    );
  }

  private renderRow ( { original, modified }: SideBySideRow ) : SideBySideRowRender< O > {
    const renderOriginal = original && this.renderLine( original, 'original' );
    const renderModified = modified && this.renderLine( modified, 'modified' );

    return Object.assign(
      () => this.options.row( renderOriginal?.() ?? null, renderModified?.() ?? null ),
      { original: renderOriginal, modified: renderModified }
    );
  }

  private renderSideBySide ( { rows }: SideBySideData ) : SideBySideRender< O > {
    const render = this.renderRow.bind( this );
    const renderRows = function* () { for ( const row of rows ) yield render( row ) };

    return Object.assign(
      () => this.options.rows( Array.from( renderRows(), row => row() ) ),
      { rows: renderRows }
    );
  }

  private renderHunk ( { header, magnitude, lines }: UnifiedHunk ) : UnifiedHunkRender< O > {
    const renderHeader = () => this.options.header( header );
    const renderMagnitude = () => this.options.magnitude( magnitude );
    const renderLines = this.renderLines( lines );

    return Object.assign(
      () => this.options.hunk( renderHeader(), Array.from( renderLines(), line => line() ), renderMagnitude() ),
      { header: renderHeader, magnitude: renderMagnitude, lines: renderLines }
    );
  }

  private renderUnified ( { hunks }: UnifiedData ) : UnifiedRender< O > {
    const render = this.renderHunk.bind( this );
    const renderHunks = function* () { for ( const hunk of hunks ) yield render( hunk ) };

    return Object.assign(
      () => this.options.hunks( Array.from( renderHunks(), hunk => hunk() ) ),
      { hunks: renderHunks }
    );
  }

  public constructor ( options: RenderOptions< O >, defaultOptions: Required< RenderOptions< O > > ) {
    this.options = { ...defaultOptions, ...options };
  }

  public render ( data: InlineData ) : InlineRender< O >;
  public render ( data: SideBySideData ) : SideBySideRender< O >;
  public render ( data: UnifiedData ) : UnifiedRender< O >;

  public render ( data: InlineData | SideBySideData | UnifiedData ) {
    if ( 'lines' in data ) return this.renderInline( data );
    if ( 'rows' in data ) return this.renderSideBySide( data );
    if ( 'hunks' in data ) return this.renderUnified( data );

    throw new TypeError( 'Unsupported formatter data' );
  }
}
