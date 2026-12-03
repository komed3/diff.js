import type { FormatterData } from '../types/formatter';
import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ANSI extends Base< string > implements Renderer< string > {
  private escape ( value: string, code: string ) : string {
    return value ? `\x1b[${ code }m${ value }\x1b[0m` : '';
  }

  private metric ( value: number | null ) : string {
    return this.escape( this.signed( value ), value === null ? '90' : value > 0 ? '32' : value < 0 ? '31' : '90' );
  }

  public constructor ( options: RenderOptions< FormatterData, string > = {} ) {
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
