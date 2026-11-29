import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ANSI extends Base< string > implements Renderer< string > {
  private escape ( value: string, code: string ) : string {
    return value ? `\x1b[${ code }m${ value }\x1b[0m` : '';
  }

  public constructor ( options: RenderOptions< string > ) {
    super( options, {
      token: ( v, t ) => t === 'insert' ? this.escape( v, '1;42;97' ) : t === 'delete' ? this.escape( v, '1;41;97' ) : v,
      lineNumber: ( number, width ) => this.escape( String( number ).padStart( width ), '2' ),
      ending: ( { original, modified } ) => original === null || modified === null || original === modified ? '' :
        this.escape( `[${ this.endingLabel( original ) } → ${ this.endingLabel( modified ) }]`, '33' ),
      line: ( number, tokens, ending, width, side ) => '',

      lines: ( lines ) => '',

      row: ( original, modified ) => '',
      rows: ( rows ) => '',

      header: ( header ) => '',
      magnitude: ( magnitude ) => '',
      hunk: ( header, lines, magnitude ) => '',
      hunks: ( hunks ) => ''
    } );
  }
}
