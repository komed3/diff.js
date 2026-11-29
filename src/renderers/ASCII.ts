import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ASCII extends Base< string > implements Renderer< string > {
  public constructor ( options: RenderOptions< string > ) {
    super( options, {
      token: ( value, type ) => ( type === 'insert' ? '+' : type === 'delete' ? '-' : '' ) + value,
      lineNumber: ( number, width, side ) => '',
      line: ( number, tokens, side ) => '',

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
