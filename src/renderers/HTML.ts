import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class HTML extends Base< string > implements Renderer< string > {
  private escape ( value: string ) : string {
    return value.replace( /[&<>"']/g, c => ( { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } )[ c ]! );
  }

  private tag ( tag: string, content: string, classes: string[] = [], props = '' ) : string {
    return `<${ tag }${props} class="${ classes.map( c => 'diff-' + c ).join( ' ' ) }">${ content }</${ tag }>`;
  }

  private block ( elements: string[], classes: string[] = [], tag: string = 'div' ) {
    return elements.length ? this.tag( tag, elements.join( '' ), classes ) : '';
  }

  public constructor ( options: RenderOptions< string > = {} ) {
    super( options, {
      token: ( { token: { type, value } } ) =>
        this.tag( type === 'insert' ? 'ins' : type === 'delete' ? 'del' : 'span', this.escape( value ), [ type ] ),
      lineNumber: ( { line: { number }, side } ) =>
        this.tag( 'span', String( number ), [ 'number', `number-${ side }` ] ),
      ending: ( { line: { ending: { original: o, modified: m } } } ) => o === null || m === null || o === m ? '' :
        this.tag( 'span', `${ this.endingLabel( o ) } &rarr; ${ this.endingLabel( m ) }`, [ 'ending' ] ),
      line: ( { data: { granularity }, side, line: { type: lt }, number, tokens, ending } ) => this.tag( 'div', `${ number }${
        this.tag( 'span', lt === 'insert' ? '+' : lt === 'delete' ? '-' : '', [ 'line-indicator', `line-indicator-${ lt }` ] ) }${
        this.block( granularity === 'token' ? tokens : tokens.map( v => this.escape( v ) ), [ 'context' ] ) }${
        ending }`, [ 'line', `line-${ side }`, `line-${ lt }` ] ),
      skip: ctx => ctx.type === 'sideBySide'
        ? this.tag( 'tr', this.tag( 'td', this.skip( ctx, '' ), [], ' colspan="2"' ), [ 'line', 'row', 'skip' ] )
        : this.tag( 'div', this.skip( ctx, '' ), [ 'row', 'skip' ] ),

      lines: ( { lines } ) => this.block( lines, [ 'inline' ] ),

      row: ( { original: o, modified: m } ) =>
        this.tag( 'tr', this.tag( 'td', o ?? '', [ 'original' ] ) + this.tag( 'td', m ?? '', [ 'modified' ] ), [ 'row' ] ),
      rows: ( { rows } ) => this.tag( 'table', this.block( rows, [], 'tbody' ), [ 'side-by-side' ] ),

      header: ( { hunk: { header: { original: o, modified: m } } } ) =>
        this.tag( 'div', `@@ -${ o.start },${ o.length } +${ m.start },${ m.length } @@`, [ 'hunk-header' ] ),
      magnitude: ( { hunk: { magnitude: { absolute, relative, percentage: p, boxes } } } ) => [
        absolute && this.tag( 'span', this.signed( absolute.value ), [ 'magnitude-absolute' ] ),
        relative && this.tag( 'span', this.signed( Number( relative.ratio?.toFixed( 3 ) ) ), [ 'magnitude-relative' ] ),
        typeof p?.percentage === 'number' && this.tag( 'span', `${ Number( p.percentage.toFixed( 3 ) ) }%`, [ 'magnitude-percentage' ] ),
        boxes && this.tag( 'span', this.signed( boxes.insert ), [ 'magnitude-insert' ] ) +
          this.tag( 'span', this.signed( boxes.delete ), [ 'magnitude-delete' ] ) +
          this.block( boxes.segments.map( ( n, i ) => this.tag( 'span', '', [
            'magnitude-box', `magnitude-box-${ [ 'insert', 'delete', 'change', 'equal' ][ i ] }`
          ] ).repeat( n ) ), [ 'magnitude-boxes' ], 'span' )
      ].filter( Boolean ).join( ' ' ),
      hunk: ( { header, magnitude: mag, lines } ) =>
        this.tag( 'section', `${ header }${ mag ? mag : '' }${ this.block( lines, [ 'hunk-lines' ] ) }`, [ 'hunk' ] ),
      hunks: ( { hunks } ) => this.block( hunks, [ 'unified' ] )
    } );
  }
}
