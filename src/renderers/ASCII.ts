import type { FormatterData } from '../types/formatter';
import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ASCII extends Base< string > implements Renderer< string > {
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
