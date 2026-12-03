import type { FormatterData } from '../types/formatter';
import type { RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ANSI< T extends FormatterData = FormatterData > extends Base< string, T > {
  private escape ( value: string, code: string ) : string {
    return value ? `\x1b[${ code }m${ value }\x1b[0m` : '';
  }

  private metric ( value: number | null ) : string {
    return this.escape( this.signed( value ), value === null ? '90' : value > 0 ? '32' : value < 0 ? '31' : '90' );
  }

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
