import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class HTML extends Base< string > implements Renderer< string > {
  private escape ( value: string ) : string {
    return value.replace( /[&<>"']/g, c => ( { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } )[ c ]! );
  }

  private tag ( tag: string, content: string, classes: string[] = [] ) : string {
    return `<${ tag } class="${ classes.map( c => 'diff-' + c ).join( ' ' ) }">${ content }</${ tag }>`;
  }

  private block ( elements: string[], classes: string[] = [], tag: string = 'div' ) {
    return elements.length ? this.tag( tag, elements.join( '' ), classes ) : '';
  }

  public constructor ( options: RenderOptions< string > ) {
    super( options, {
      token: ( value, type ) =>
        this.tag( type === 'insert' ? 'ins' : type === 'delete' ? 'del' : 'span', this.escape( value ), [ type ] ),
      lineNumber: ( number, _, side ) => this.tag( 'span', String( number ), [ 'number', `number-${ side }` ] ),
      ending: ( { original, modified } ) =>
        original === null || modified === null || original === modified ? '' :
        this.tag( 'span', `${ this.endingLabel( original ) } &rarr; ${ this.endingLabel( modified ) }`, [ 'ending' ] ),
      line: ( number, tokens, ending, token, _, side ) => this.tag( 'div', `${ number }${
        this.block( token ? tokens : tokens.map( t => this.escape( t ) ), [ 'content' ], 'span' )
      }${ ending }`, [ 'line', `line-${ side }` ] ),

      lines: lines => this.block( lines, [ 'inline' ] ),

      row: ( o, m ) => this.tag( 'div', this.tag( 'div', o ?? '', [ 'original' ] ) + this.tag( 'div', m ?? '', [ 'modified' ] ), [ 'row' ] ),
      rows: rows => this.block( rows, [ 'side-by-side' ] ),

      header: ( { original: o, modified: m } ) =>
        this.tag( 'div', `@@ -${ o.start },${ o.length } +${ m.start },${ m.length } @@`, [ 'hunk-header' ] ),
      magnitude: ( { absolute, relative, percentage, boxes } ) => [
        absolute && this.tag( 'span', this.signed( absolute.value ), [ 'magnitude-absolute' ] ),
        relative && this.tag( 'span', this.signed( relative.value ), [ 'magnitude-relative' ] ),
        typeof percentage?.percentage === 'number' && this.tag( 'span', `${ percentage.percentage }%`, [ 'magnitude-percentage' ] ),
        boxes && this.tag( 'span', this.signed( boxes.insert ), [ 'magnitude-insert' ] ) +
          this.tag( 'span', this.signed( boxes.delete ), [ 'magnitude-delete' ] ) +
          this.block( boxes.segments.map( ( n, i ) => this.tag( 'span', '', [
            'magnitude-box', `magnitude-box-${ [ 'insert', 'delete', 'change', 'equal' ][ i ] }`
          ] ).repeat( n ) ), [ 'magnitude-boxes' ], 'span' )
      ].filter( Boolean ).join( ' ' ),
      hunk: ( header, lines, mag ) =>
        this.tag( 'section', `${ header }${ mag ? mag : '' }${ this.block( lines, [ 'hunk-lines' ] ) }`, [ 'hunk' ] ),
      hunks: hunks => this.block( hunks, [ 'unified' ] )
    } );
  }
}
