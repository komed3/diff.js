import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ANSI extends Base< string > implements Renderer< string > {
  private escape ( value: string, code: string ) : string {
    return value ? `\x1b[${ code }m${ value }\x1b[0m` : '';
  }

  public constructor ( options: RenderOptions< string > = {} ) {
    super( options, {
      token: ( { token: { type, value: v } } ) =>
        type === 'insert' ? this.escape( v, '1;42;97' ) : type === 'delete' ? this.escape( v, '1;41;97' ) : v,
      lineNumber: ( { line: { number }, maxLineNumberWidth } ) =>
        String( number ).padStart( maxLineNumberWidth ),
      ending: ( {} ) => '',
      line: ( {} ) => '',
      skip: ( {} ) => '',

      lines: ( { lines } ) => lines.join( '\n' ),

      row: ( {} ) => '',
      rows: ( { rows } ) => rows.join( '\n' ),

      header: ( { hunk: { header: { original: o, modified: m } } } ) =>
        this.escape( `@@ -${ o.start },${ o.length } +${ m.start },${ m.length } @@`, '1;36' ),
      magnitude: ( {} ) => '',
      hunk: ( { header, magnitude, lines } ) =>
        `${ header }${ magnitude.length ? `   ${ magnitude }` : '' }\n\n${ lines.join( '\n' ) }\n`,
      hunks: ( { hunks } ) => hunks.join( '\n\n' )
    } );
  }
}
