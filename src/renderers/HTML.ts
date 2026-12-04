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

  public constructor ( options: RenderOptions< string > = {} ) {
    super( options, {
      token: ( { token: { type, value } } ) =>
        this.tag( type === 'insert' ? 'ins' : type === 'delete' ? 'del' : 'span', this.escape( value ), [ type ] ),
      lineNumber: ( { line: { number }, side } ) =>
        this.tag( 'span', String( number ), [ 'number', `number-${ side }` ] ),
      ending: ( { line: { ending: { original: o, modified: m } } } ) => o === null || m === null || o === m ? '' :
        this.tag( 'span', `${ this.endingLabel( o ) } &rarr; ${ this.endingLabel( m ) }`, [ 'ending' ] ),
      line: ( {} ) => '',
      skip: ( { skip: { original: o, modified: m } } ) => this.tag( 'div', o || m ? `… ${ [
        o && `O${ o.start }:${ o.start + o.length }`, m && `M${ m.start }:${ m.start + m.length }`
      ].filter( Boolean ).join( ' / ' ) } …` : '…', [ 'row', 'skip' ] ),

      lines: ( { lines } ) => this.block( lines, [ 'inline' ] ),

      row: ( { original: o, modified: m } ) =>
        this.tag( 'div', this.tag( 'div', o ?? '', [ 'original' ] ) + this.tag( 'div', m ?? '', [ 'modified' ] ), [ 'row' ] ),
      rows: ( { rows } ) => this.block( rows, [ 'side-by-side' ] ),

      header: ( { hunk: { header: { original: o, modified: m } } } ) =>
        this.tag( 'div', `@@ -${ o.start },${ o.length } +${ m.start },${ m.length } @@`, [ 'hunk-header' ] ),
      magnitude: ( {} ) => '',
      hunk: ( { header, magnitude: mag, lines } ) =>
        this.tag( 'section', `${ header }${ mag ? mag : '' }${ this.block( lines, [ 'hunk-lines' ] ) }`, [ 'hunk' ] ),
      hunks: ( { hunks } ) => this.block( hunks, [ 'unified' ] )
    } );
  }
}
