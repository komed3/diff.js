import type {
  FormatSide, FormatterData, InlineData, InlineLine, InlineToken, SideBySideData,
  SideBySideRow, UnifiedData, UnifiedHunk
} from '../types/formatter';
import type {
  InlineRender, LineRender, Renderer, RenderGenerator, RenderOptions, RenderOutput,
  SideBySideRender, SideBySideRowRender, TokenRender, UnifiedHunkRender, UnifiedRender
} from '../types/renderer';


export class Base< O > implements Renderer< O > {
  protected readonly options: Required< RenderOptions< O > >;

  protected signed ( value: number | null ) : string {
    return value === null ? '' : `${ value > 0 ? '+' : value < 0 ? '' : '±' }${ value }`;
  }

  protected endingLabel ( ending: string ) : string {
    return { '': 'EOF', '\n': 'LF', '\r\n': 'CRLF', '\r': 'CR', '\u2028': 'LS', '\u2029': 'PS' }[ ending ] ?? 'UNK';
  }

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

  private renderLine ( { number, tokens, ending }: InlineLine, token: boolean, width: number, side: FormatSide = 'inline' ) : LineRender< O > {
    const render = token && this.renderTokens( tokens );

    return Object.assign(
      () => this.options.line( this.options.lineNumber( number, width, side ),
        render ? Array.from( render(), token => token() ) : tokens.map( ( { value } ) => value ),
        this.options.ending( ending, side ), token, width, side ),
      render && { tokens: render }
    );
  }

  private renderLines ( lines: readonly InlineLine[], token: boolean, width: number, side: FormatSide = 'inline' ) : RenderGenerator< LineRender< O > > {
    const render = this.renderLine.bind( this );
    return function* () { for ( const line of lines ) yield render( line, token, width, side ) };
  }

  private renderInline ( { lines }: InlineData, token: boolean, width: number ) : InlineRender< O > {
    const render = this.renderLines( lines, token, width );

    return Object.assign(
      () => this.options.lines( Array.from( render(), line => line() ) ),
      { lines: render }
    );
  }

  private renderRow ( { original, modified }: SideBySideRow, token: boolean, width: number ) : SideBySideRowRender< O > {
    const renderOriginal = original && this.renderLine( original, token, width, 'original' );
    const renderModified = modified && this.renderLine( modified, token, width, 'modified' );

    return Object.assign(
      () => this.options.row( renderOriginal?.() ?? null, renderModified?.() ?? null ),
      { original: renderOriginal, modified: renderModified }
    );
  }

  private renderSideBySide ( { rows }: SideBySideData, token: boolean, width: number ) : SideBySideRender< O > {
    const render = this.renderRow.bind( this );
    const renderRows = function* () { for ( const row of rows ) yield render( row, token, width ) };

    return Object.assign(
      () => this.options.rows( Array.from( renderRows(), row => row() ) ),
      { rows: renderRows }
    );
  }

  private renderHunk ( { header, magnitude, lines }: UnifiedHunk, token: boolean, width: number ) : UnifiedHunkRender< O > {
    const renderHeader = () => this.options.header( header );
    const renderMagnitude = () => this.options.magnitude( magnitude );
    const renderLines = this.renderLines( lines, token, width );

    return Object.assign(
      () => this.options.hunk( renderHeader(), Array.from( renderLines(), line => line() ), renderMagnitude() ),
      { header: renderHeader, magnitude: renderMagnitude, lines: renderLines }
    );
  }

  private renderUnified ( { hunks }: UnifiedData, token: boolean, width: number ) : UnifiedRender< O > {
    const render = this.renderHunk.bind( this );
    const renderHunks = function* () { for ( const hunk of hunks ) yield render( hunk, token, width ) };

    return Object.assign(
      () => this.options.hunks( Array.from( renderHunks(), hunk => hunk() ) ),
      { hunks: renderHunks }
    );
  }

  public constructor ( options: RenderOptions< O >, defaultOptions: Required< RenderOptions< O > > ) {
    this.options = { ...defaultOptions, ...options };
  }

  public render < T extends FormatterData > ( data: T ) : RenderOutput< O, T >;

  public render ( data: InlineData ) : InlineRender< O >;
  public render ( data: SideBySideData ) : SideBySideRender< O >;
  public render ( data: UnifiedData ) : UnifiedRender< O >;

  public render ( data: InlineData | SideBySideData | UnifiedData ) {
    const width = this.getWidth( data ), token = data.granularity === 'token';

    if ( 'lines' in data ) return this.renderInline( data, token, width );
    if ( 'rows' in data ) return this.renderSideBySide( data, token, width );
    if ( 'hunks' in data ) return this.renderUnified( data, token, width );

    throw new TypeError( 'Unsupported formatter data' );
  }
}
