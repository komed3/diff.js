import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ANSI extends Base< string > implements Renderer< string > {
  public constructor ( options: RenderOptions< string > ) {
    super( options, {
      token: ( value, type ) => '',
      lineNumber: ( number, side, operation ) => '',
      line: ( number, tokens, side, operation ) => '',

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
