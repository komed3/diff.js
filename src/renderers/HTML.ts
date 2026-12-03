import type { FormatterData } from '../types/formatter';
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

  public constructor ( options: RenderOptions< FormatterData, string > = {} ) {
    super( options, {
      token: ( {} ) => '',
      lineNumber: ( {} ) => '',
      ending: ( {} ) => '',
      line: ( {} ) => '',
      skip: ( {} ) => '',

      lines: ( {} ) => '',

      row: ( {} ) => '',
      rows: ( {} ) => '',

      header: ( {} ) => '',
      magnitude: ( {} ) => '',
      hunk: ( {} ) => '',
      hunks: ( {} ) => ''
    } );
  }
}
