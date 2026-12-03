import type {
  FormatterData, InlineData, InlineLine, InlineToken, SideBySideData, SideBySideRow,
  SkipRange, UnifiedData, UnifiedHunk
} from '../types/formatter';
import type {
  BaseRenderContext, InlineRender, LineRender, RenderContext, RenderContextSource, Renderer, RenderGenerator,
  RenderOptions, RenderOutput, SideBySideRender, SideBySideRowRender, SkipRender,
  TokenRender, UnifiedHunkRender, UnifiedRender
} from '../types/renderer';


export class Base< O > implements Renderer< O > {
  protected readonly options: Required< RenderOptions< FormatterData, O > >;

  protected signed ( value: number | null ) : string {
    return value === null ? '' : `${ value > 0 ? '+' : value < 0 ? '' : '±' }${ value }`;
  }

  protected endingLabel ( ending: string ) : string {
    return { '': 'EOF', '\n': 'LF', '\r\n': 'CRLF', '\r': 'CR', '\u2028': 'LS', '\u2029': 'PS' }[ ending ] ?? 'UNK';
  }

  private context < T extends FormatterData > ( data: T ) : RenderContext< T > {
    const { lines, rows, hunks } = data as RenderContextSource< T >;

    const ctxLines = Array.isArray( lines ) ? lines.filter( ( line ): line is InlineLine => 'number' in line )
      : rows ? rows.flatMap( ( { original, modified } ) => [ original, modified ]
        .filter( ( line ): line is InlineLine => !! line && 'number' in line ) )
      : hunks ? hunks.flatMap( ( { lines } ) => lines ) : [];

    return { ...data,
      maxLineLength: Math.max( 0, ...ctxLines.map( ( { tokens } ) => tokens.reduce( ( l, { value } ) => l + value.length, 0 ) ) ),
      maxLineNumberWidth: String( Math.max( 0, ...ctxLines.map( ( { number } ) => number ) ) ).length,
      lineCount: ctxLines.length
    };
  }

  private renderToken (
    ctx: BaseRenderContext, line: InlineLine, token: InlineToken, lineIndex: number, tokenIndex: number
  ) : TokenRender< O > {
    return () => this.options.token( { ...ctx, line, lineIndex, token, tokenIndex } );
  }

  private renderTokens ( ctx: BaseRenderContext, line: InlineLine, lineIndex: number ) : RenderGenerator< TokenRender< O > > {
    const render = this.renderToken.bind( this ), tokens = line.tokens;
    return function* () { for ( let i = 0; i < tokens.length; i++ ) yield render( ctx, line, tokens[ i ], lineIndex, i ) };
  }

  private renderLine ( ctx: BaseRenderContext, line: InlineLine, lineIndex: number ) : LineRender< O > {
    const lineContext = { ...ctx, line, lineIndex }, number = this.options.lineNumber( lineContext );
    const ending = this.options.ending( lineContext ), tokens = ctx.granularity === 'token'
      ? Array.from( this.renderTokens( ctx, line, lineIndex )(), render => render() )
      : line.tokens.map( ( { value } ) => value ) as O[];

    return Object.assign(
      () => this.options.line( { ...lineContext, number, tokens, ending } ),
      ctx.granularity === 'token' ? { tokens: this.renderTokens( ctx, line, lineIndex ) } : {}
    );
  }

  private renderSkip ( ctx: BaseRenderContext, skip: SkipRange ) : SkipRender< O > {
    return () => this.options.skip( { ...ctx, skip } );
  }

  private renderLines ( ctx: BaseRenderContext, lines: readonly InlineLine[] ) : RenderGenerator< LineRender< O > > {
    const render = this.renderLine.bind( this );
    return function* () { for ( let i = 0; i < lines.length; i++ ) yield render( ctx, lines[ i ], i ) };
  }

  private renderInlineLines (
    ctx: BaseRenderContext, lines: readonly ( InlineLine | SkipRange )[]
  ) : RenderGenerator< LineRender< O > | SkipRender< O > > {
    const renderLine = this.renderLine.bind( this ), renderSkip = this.renderSkip.bind( this );

    return function* () { for ( let i = 0; i < lines.length; i++ ) {
      const line = lines[ i ];
      yield 'number' in line ? renderLine( ctx, line, i ) : renderSkip( ctx, line );
    } };
  }

  private renderInline ( data: InlineData, ctx: BaseRenderContext ) : InlineRender< O > {
    const lines = this.renderInlineLines( ctx, data.lines );
    return { out: () => this.options.lines( { ...ctx, lines: Array.from( lines(), render => render() ) } ), lines };
  }

  private renderRow ( ctx: BaseRenderContext, row: SideBySideRow, rowIndex: number ) : SideBySideRowRender< O > {
    const original = row.original && this.renderLine( ctx, row.original, rowIndex );
    const modified = row.modified && this.renderLine( ctx, row.modified, rowIndex );

    return Object.assign( () => this.options.row( {
      ...ctx, row, rowIndex, original: original?.() ?? null, modified: modified?.() ?? null
    } ), { original, modified } );
  }

  private isRow ( row: SkipRange | SideBySideRow ) : row is SideBySideRow {
    return ( ! row.original || 'number' in row.original ) && ( ! row.modified || 'number' in row.modified );
  }

  private renderRows (
    ctx: BaseRenderContext, rows: readonly ( SkipRange | SideBySideRow )[]
  ) : RenderGenerator< SideBySideRowRender< O > | SkipRender< O > > {
    const renderRow = this.renderRow.bind( this ), renderSkip = this.renderSkip.bind( this );
    const isRow = this.isRow.bind( this );

    return function* () { for ( let i = 0; i < rows.length; i++ ) {
      const row = rows[ i ];
      yield isRow( row ) ? renderRow( ctx, row, i ) : renderSkip( ctx, row );
    } };
  }

  private renderSideBySide ( data: SideBySideData, ctx: BaseRenderContext ) : SideBySideRender< O > {
    const rows = this.renderRows( ctx, data.rows );
    return { out: () => this.options.rows( { ...ctx, rows: Array.from( rows(), render => render() ) } ), rows };
  }

  private renderHunk ( ctx: BaseRenderContext, hunk: UnifiedHunk, hunkIndex: number ) : UnifiedHunkRender< O > {
    const hunkContext = { ...ctx, hunk, hunkIndex };
    const header = () => this.options.header( hunkContext );
    const magnitude = () => this.options.magnitude( hunkContext );
    const lines = this.renderLines( ctx, hunk.lines );

    return Object.assign( () => this.options.hunk( {
      ...hunkContext, header: header(), magnitude: magnitude(), lines: Array.from( lines(), render => render() )
    } ), { header, magnitude, lines } );
  }

  private renderHunks ( ctx: BaseRenderContext, hunks: readonly UnifiedHunk[] ) : RenderGenerator< UnifiedHunkRender< O > > {
    const render = this.renderHunk.bind( this );
    return function* () { for ( let i = 0; i < hunks.length; i++ ) yield render( ctx, hunks[ i ], i ) };
  }

  private renderUnified ( data: UnifiedData, ctx: BaseRenderContext ) : UnifiedRender< O > {
    const hunks = this.renderHunks( ctx, data.hunks );
    return { out: () => this.options.hunks( { ...ctx, hunks: Array.from( hunks(), render => render() ) } ), hunks };
  }

  public constructor ( options: RenderOptions< FormatterData, O >, defaultOptions: Required< RenderOptions< FormatterData, O > > ) {
    this.options = { ...defaultOptions, ...options };
  }

  public render < T extends FormatterData > ( data: T ) : RenderOutput< O, T >;

  public render ( data: InlineData ) : InlineRender< O >;
  public render ( data: SideBySideData ) : SideBySideRender< O >;
  public render ( data: UnifiedData ) : UnifiedRender< O >;

  public render ( data: FormatterData ) {
    const ctx = this.context( data );

    if ( 'lines' in data ) return this.renderInline( data as InlineData, ctx );
    if ( 'rows' in data ) return this.renderSideBySide( data as SideBySideData, ctx );
    return this.renderUnified( data as UnifiedData, ctx );
  }
}
