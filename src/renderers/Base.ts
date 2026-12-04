import type { InlineData, InlineLine, SideBySideData, SideBySideRow, SkipRange, UnifiedData } from '../types/formatter';
import type {
  InlineRender, LineRender, RenderContext, RenderContextType, Renderer, RenderGenerator,
  RenderHunkContext, RenderLineContext, RenderOptions, RenderOutput, RenderRowContext,
  RenderSkipContext, RenderSource, RenderTokenContext, SideBySideRender, SideBySideRowRender,
  SkipRender, TokenRender, UnifiedHunkRender, UnifiedRender
} from '../types/renderer';


export class Base< O > implements Renderer< O > {
  protected readonly options: Required< RenderOptions< O > >;

  protected signed ( value: number | null ) : string {
    return value === null ? '' : `${ value > 0 ? '+' : value < 0 ? '' : '±' }${ value }`;
  }

  protected endingLabel ( ending: string ) : string {
    return { '': 'EOF', '\n': 'LF', '\r\n': 'CRLF', '\r': 'CR', '\u2028': 'LS', '\u2029': 'PS' }[ ending ] ?? 'UNK';
  }

  protected skip ( { skip: { original: o, modified: m } }: RenderSkipContext, lb = '\n' ) : string {
    if ( o == null && m == null ) return `${ lb }…${ lb }`;
    if ( o && m && o.start === m.start && o.length === m.length ) return `${ lb }… L${ o.start }:${ o.start + o.length } …${ lb }`;
    return `${ lb }… ${ [ o && `O${ o.start }:${ o.start + o.length }`, m && `M${ m.start }:${ m.start + m.length }` ]
      .filter( Boolean ).join( ' / ' ) } …${ lb }`;
  }

  private context < T extends RenderSource > ( data: T, type: RenderContextType< T > ) : RenderContext< T > {
    const lines = 'lines' in data ? data.lines.filter( ( line ): line is InlineLine => 'number' in line )
      : 'rows' in data ? data.rows.flatMap( ( { original, modified } ) => [ original, modified ]
        .filter( ( line ): line is InlineLine => !! line && 'number' in line ) )
      : data.hunks.flatMap( ( { lines } ) => lines );

    return {
      data, type, lineCount: lines.length,
      maxLineLength: Math.max( 0, ...lines.map( ( { tokens } ) => tokens.reduce( ( n, { value } ) => n + value.length, 0 ) ) ),
      maxLineNumberWidth: String( Math.max( 0, ...lines.map( ( { number } ) => number ) ) ).length
    };
  }

  private renderToken ( ctx: RenderTokenContext ) : TokenRender< O > {
    return () => this.options.token( ctx );
  }

  private renderTokens ( ctx: RenderLineContext ) : RenderGenerator< TokenRender< O > > {
    const render = this.renderToken.bind( this );

    return function* () { for ( const [ tokenIndex, token ] of ctx.line.tokens.entries() )
      yield render( { ...ctx, token, tokenIndex } ) };
  }

  private renderLine ( ctx: RenderLineContext ) : LineRender< O > {
    const number = this.options.lineNumber( ctx ), ending = this.options.ending( ctx );
    const tokens = ctx.data.granularity === 'token' ? Array.from( this.renderTokens( ctx )(), render => render() )
      : ctx.line.tokens.map( ( { value } ) => value ) as O[];

    return Object.assign( () => this.options.line( { ...ctx, number, tokens, ending } ),
      ctx.data.granularity === 'token' ? { tokens: this.renderTokens( ctx ) } : {} );
  }

  private renderLines ( ctx: RenderContext, lines: readonly InlineLine[] ) : RenderGenerator< LineRender< O > > {
    const render = this.renderLine.bind( this );

    return function* () { for ( const [ lineIndex, line ] of lines.entries() )
      yield render( { ...ctx, line, lineIndex, side: 'inline' } ) };
  }

  private renderSkip ( ctx: RenderSkipContext ) : SkipRender< O > {
    return () => this.options.skip( ctx );
  }

  private renderInlineLines ( ctx: RenderContext< InlineData > ) : RenderGenerator< LineRender< O > | SkipRender< O > > {
    const renderLine = this.renderLine.bind( this ), renderSkip = this.renderSkip.bind( this );

    return function* () { for ( const [ lineIndex, line ] of ctx.data.lines.entries() )
      yield 'number' in line ? renderLine( { ...ctx, line, lineIndex, side: 'inline' } ) : renderSkip( { ...ctx, skip: line } ) };
  }

  private renderInline ( ctx: RenderContext< InlineData > ) : InlineRender< O > {
    const lines = this.renderInlineLines( ctx );
    return { out: () => this.options.lines( { ...ctx, lines: Array.from( lines(), render => render() ) } ), lines };
  }

  private renderRow ( ctx: RenderRowContext ) : SideBySideRowRender< O > {
    const { row, rowIndex: lineIndex } = ctx;
    const original = row.original && this.renderLine( { ...ctx, line: row.original, lineIndex, side: 'original' } );
    const modified = row.modified && this.renderLine( { ...ctx, line: row.modified, lineIndex, side: 'modified' } );

    return Object.assign( () => this.options.row( {
      ...ctx, original: original?.() ?? null, modified: modified?.() ?? null
    } ), { original, modified } );
  }

  private isRow ( row: SideBySideRow | SkipRange ) : row is SideBySideRow {
    return ( ! row.original || 'number' in row.original ) && ( ! row.modified || 'number' in row.modified );
  }

  private renderRows ( ctx: RenderContext< SideBySideData > ) : RenderGenerator< SideBySideRowRender< O > | SkipRender< O > > {
    const renderRow = this.renderRow.bind( this ), renderSkip = this.renderSkip.bind( this ), isRow = this.isRow.bind( this );

    return function* () { for ( const [ rowIndex, row ] of ctx.data.rows.entries() )
      yield isRow( row ) ? renderRow( { ...ctx, row, rowIndex } ) : renderSkip( { ...ctx, skip: row } ) };
  }

  private renderSideBySide ( ctx: RenderContext< SideBySideData > ) : SideBySideRender< O > {
    const rows = this.renderRows( ctx );
    return { out: () => this.options.rows( { ...ctx, rows: Array.from( rows(), render => render() ) } ), rows };
  }

  private renderHunk ( ctx: RenderHunkContext ) : UnifiedHunkRender< O > {
    const header = () => this.options.header( ctx ), magnitude = () => this.options.magnitude( ctx );
    const lines = this.renderLines( ctx, ctx.hunk.lines );

    return Object.assign( () => this.options.hunk( {
      ...ctx, header: header(), magnitude: magnitude(), lines: Array.from( lines(), render => render() )
    } ), { header, magnitude, lines } );
  }

  private renderHunks ( ctx: RenderContext< UnifiedData > ) : RenderGenerator< UnifiedHunkRender< O > > {
    const render = this.renderHunk.bind( this );

    return function* () { for ( const [ hunkIndex, hunk ] of ctx.data.hunks.entries() )
      yield render( { ...ctx, hunk, hunkIndex } ) };
  }

  private renderUnified ( ctx: RenderContext< UnifiedData > ) : UnifiedRender< O > {
    const hunks = this.renderHunks( ctx );
    return { out: () => this.options.hunks( { ...ctx, hunks: Array.from( hunks(), render => render() ) } ), hunks };
  }

  public constructor ( options: RenderOptions< O >, defaultOptions: Required< RenderOptions< O > > ) {
    this.options = { ...defaultOptions, ...options };
  }

  public render < T extends RenderSource > ( data: T ) : RenderOutput< O, T >;

  public render ( data: InlineData ) : InlineRender< O >;
  public render ( data: SideBySideData ) : SideBySideRender< O >;
  public render ( data: UnifiedData ) : UnifiedRender< O >;

  public render ( data: RenderSource ) {
    if ( 'lines' in data ) return this.renderInline( this.context( data, 'inline' ) );
    if ( 'rows' in data ) return this.renderSideBySide( this.context( data, 'sideBySide' ) );
    return this.renderUnified( this.context( data, 'unified' ) );
  }
}
