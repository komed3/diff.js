import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ASCII extends Base< string > implements Renderer< string > {
  public constructor ( options: RenderOptions< string > ) {
    super( options, {
      token: ( value, type ) => ( type === 'insert' ? '+' : type === 'delete' ? '-' : '' ) + value,
      lineNumber: ( number, width ) => String( number ).padStart( width ),
      line: ( number, tokens, side ) => '',

      lines: lines => lines.join( '\n' ),

      row: ( original, modified ) => '',
      rows: rows => rows.join( '\n' ),

      header: ( { original: o, modified: m } ) => `@@ -${ o.start },${ o.length } +${ m.start },${ m.length } @@`,
      magnitude: ( magnitude ) => '',
      hunk: ( header, lines, magnitude ) => `${ header }${ magnitude.length ? `  ${ magnitude }` : '' }\n${ lines }`,
      hunks: ( hunks ) => hunks.join( '\n\n' )
    } );
  }
}
