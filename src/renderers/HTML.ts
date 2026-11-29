import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class HTML extends Base< string > implements Renderer< string > {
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
