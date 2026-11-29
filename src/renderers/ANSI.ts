import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ANSI extends Base< string > implements Renderer< string > {
  private escape ( value: string, code: string ) : string {
    return value ? `\x1b[${ code }m${ value }\x1b[0m` : '';
  }

  public constructor ( options: RenderOptions< string > ) {
    super( options, {
      token: ( value, type ) => '',
      lineNumber: ( number, width, side ) => '',
      ending: ( ending, side ) => '',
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
