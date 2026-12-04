import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ANSI extends Base< string > implements Renderer< string > {
  private escape ( value: string, code: string ) : string {
    return value ? `\x1b[${ code }m${ value }\x1b[0m` : '';
  }

  public constructor ( options: RenderOptions< string > = {} ) {
    super( options, {
      token: ( { token: { type, value } } ) =>
        type === 'insert' ? this.escape( value, '1;42;97' ) : type === 'delete' ? this.escape( value, '1;41;97' ) : value,
      lineNumber: ( {} ) => '',
      ending: ( {} ) => '',
      line: ( {} ) => '',
      skip: ( {} ) => '',

      lines: ( { lines } ) => lines.join( '\n' ),

      row: ( {} ) => '',
      rows: ( { rows } ) => rows.join( '\n' ),

      header: ( {} ) => '',
      magnitude: ( {} ) => '',
      hunk: ( {} ) => '',
      hunks: ( { hunks } ) => hunks.join( '\n\n' )
    } );
  }
}
