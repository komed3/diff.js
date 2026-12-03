import type {
  FormatterData, InlineData, InlineLine, SideBySideData, SideBySideRow,
  SkipRange, UnifiedData
} from '../types/formatter';
import type {
  InlineRender, LineRender, RenderContext, RenderContextSource, Renderer, RenderGenerator,
  RenderHunkContext, RenderInlineContext, RenderLineContext, RenderOptions, RenderOutput,
  RenderRowContext, RenderSideBySideContext, RenderSkipContext, RenderTokenContext,
  RenderUnifiedContext, SideBySideRender, SideBySideRowRender, SkipRender, TokenRender,
  UnifiedHunkRender, UnifiedRender
} from '../types/renderer';


export class Base< O, T extends FormatterData = FormatterData > implements Renderer< O, T > {
  protected readonly options: Required< RenderOptions< T, O > >;

  protected signed ( value: number | null ) : string {
    return value === null ? '' : `${ value > 0 ? '+' : value < 0 ? '' : '±' }${ value }`;
  }

  protected endingLabel ( ending: string ) : string {
    return { '': 'EOF', '\n': 'LF', '\r\n': 'CRLF', '\r': 'CR', '\u2028': 'LS', '\u2029': 'PS' }[ ending ] ?? 'UNK';
  }

  private context ( data: T ) : RenderContext< T > {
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

  private renderToken ( ctx: RenderTokenContext< T > ) : TokenRender< O > {
    return () => this.options.token( ctx );
  }

  private renderTokens ( ctx: RenderLineContext< T > ) : RenderGenerator< TokenRender< O > > {
    const render = this.renderToken.bind( this ), tokens = ctx.line.tokens;
    return function* () { for ( let i = 0; i < tokens.length; i++ ) yield render( { ...ctx, token: tokens[ i ], tokenIndex: i } ) };
  }

  private renderLine ( ctx: RenderLineContext< T > ) : LineRender< O > {
    const { line } = ctx, number = this.options.lineNumber( ctx );
    const ending = this.options.ending( ctx ), tokens = ctx.granularity === 'token'
      ? Array.from( this.renderTokens( ctx )(), render => render() )
      : line.tokens.map( ( { value } ) => value ) as O[];

    return Object.assign(
      () => this.options.line( { ...ctx, number, tokens, ending } ),
      ctx.granularity === 'token' ? { tokens: this.renderTokens( ctx ) } : {}
    );
  }

  private renderSkip ( ctx: RenderSkipContext< T > ) : SkipRender< O > {
    return () => this.options.skip( ctx );
  }

  private renderLines ( ctx: RenderHunkContext< T > ) : RenderGenerator< LineRender< O > > {
    const render = this.renderLine.bind( this ), { lines } = ctx.hunk;
    return function* () { for ( let i = 0; i < lines.length; i++ ) yield render( { ...ctx, line: lines[ i ], lineIndex: i } ) };
  }

  private renderInlineLines ( ctx: RenderInlineContext< T > ) : RenderGenerator< LineRender< O > | SkipRender< O > > {
    const renderLine = this.renderLine.bind( this ), renderSkip = this.renderSkip.bind( this ), { lines } = ctx;

    return function* () { for ( let i = 0; i < lines.length; i++ ) {
      const line = lines[ i ];
      yield 'number' in line ? renderLine( { ...ctx, line, lineIndex: i } ) : renderSkip( { ...ctx, skip: line } );
    } };
  }

  private renderInline ( ctx: RenderInlineContext< T > ) : InlineRender< O > {
    const lines = this.renderInlineLines( ctx );
    return { out: () => this.options.lines( { ...ctx, lines: Array.from( lines(), render => render() ) } ), lines };
  }

  private renderRow ( ctx: RenderRowContext< T > ) : SideBySideRowRender< O > {
    const { row, rowIndex } = ctx;
    const original = row.original && this.renderLine( { ...ctx, line: row.original, lineIndex: rowIndex } );
    const modified = row.modified && this.renderLine( { ...ctx, line: row.modified, lineIndex: rowIndex } );

    return Object.assign( () => this.options.row( {
      ...ctx, original: original?.() ?? null, modified: modified?.() ?? null
    } ), { original, modified } );
  }

  private isRow ( row: SkipRange | SideBySideRow ) : row is SideBySideRow {
    return ( ! row.original || 'number' in row.original ) && ( ! row.modified || 'number' in row.modified );
  }

  private renderRows ( ctx: RenderSideBySideContext< T > ) : RenderGenerator< SideBySideRowRender< O > | SkipRender< O > > {
    const renderRow = this.renderRow.bind( this ), renderSkip = this.renderSkip.bind( this ), { rows } = ctx;
    const isRow = this.isRow.bind( this );

    return function* () { for ( let i = 0; i < rows.length; i++ ) {
      const row = rows[ i ];
      yield isRow( row ) ? renderRow( { ...ctx, row, rowIndex: i } ) : renderSkip( { ...ctx, skip: row } );
    } };
  }

  private renderSideBySide ( ctx: RenderSideBySideContext< T > ) : SideBySideRender< O > {
    const rows = this.renderRows( ctx );
    return { out: () => this.options.rows( { ...ctx, rows: Array.from( rows(), render => render() ) } ), rows };
  }

  private renderHunk ( ctx: RenderHunkContext< T > ) : UnifiedHunkRender< O > {
    const header = () => this.options.header( ctx ), magnitude = () => this.options.magnitude( ctx );
    const lines = this.renderLines( ctx );

    return Object.assign( () => this.options.hunk( {
      ...ctx, header: header(), magnitude: magnitude(), lines: Array.from( lines(), render => render() )
    } ), { header, magnitude, lines } );
  }

  private renderHunks ( ctx: RenderUnifiedContext< T > ) : RenderGenerator< UnifiedHunkRender< O > > {
    const render = this.renderHunk.bind( this ), { hunks } = ctx;
    return function* () { for ( let i = 0; i < hunks.length; i++ ) yield render( { ...ctx, hunk: hunks[ i ], hunkIndex: i } ) };
  }

  private renderUnified ( ctx: RenderUnifiedContext< T > ) : UnifiedRender< O > {
    const hunks = this.renderHunks( ctx );
    return { out: () => this.options.hunks( { ...ctx, hunks: Array.from( hunks(), render => render() ) } ), hunks };
  }

  public constructor ( options: RenderOptions< T, O >, defaultOptions: Required< RenderOptions< T, O > > ) {
    this.options = { ...defaultOptions, ...options };
  }

  public render ( data: T ) : RenderOutput< O, T >;

  public render ( data: InlineData ) : InlineRender< O >;
  public render ( data: SideBySideData ) : SideBySideRender< O >;
  public render ( data: UnifiedData ) : UnifiedRender< O >;

  public render ( data: FormatterData ) {
    const ctx = this.context( data as T );

    if ( 'lines' in data ) return this.renderInline( { ...ctx, lines: ( data as InlineData ).lines } );
    if ( 'rows' in data ) return this.renderSideBySide( { ...ctx, rows: ( data as SideBySideData ).rows } );
    return this.renderUnified( { ...ctx, hunks: ( data as UnifiedData ).hunks } );
  }
}
