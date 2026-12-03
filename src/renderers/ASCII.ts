import type { FormatterData } from '../types/formatter';
import type { RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ASCII< T extends FormatterData = FormatterData > extends Base< string, T > {
  public constructor ( options: RenderOptions< T, string > = {} ) {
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
