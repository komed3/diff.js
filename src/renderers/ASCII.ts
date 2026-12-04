import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ASCII extends Base< string > implements Renderer< string > {
  public constructor ( options: RenderOptions< string > = {} ) {
    super( options, {
      token: ( { token: { type, value } } ) => type === 'equal' ? value : `${ type === 'insert' ? '+' : '-' }[${ value }]`,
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
