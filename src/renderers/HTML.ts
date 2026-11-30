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
      line: ( number, tokens, ending, _, side ) =>
        this.tag( 'div', `${ number }${ this.block( tokens, [ 'content' ], 'span' ) }${ ending }`, [ 'line', `line-${ side }` ] ),

      lines: lines => this.block( lines, [ 'inline' ] ),

      row: ( original, modified ) => '',
      rows: ( rows ) => '',

      header: ( { original: o, modified: m } ) =>
        this.tag( 'div', `@@ -${ o.start },${ o.length } +${ m.start },${ m.length } @@`, [ 'hunk-header' ] ),
      magnitude: ( magnitude ) => '',
      hunk: ( header, lines, mag ) =>
        this.tag( 'section', `${ header }${ mag ? mag : '' }${ this.block( lines, [ 'hunk-lines' ] ) }`, [ 'hunk' ] ),
      hunks: hunks => this.block( hunks, [ 'unified' ] )
    } );
  }
}
