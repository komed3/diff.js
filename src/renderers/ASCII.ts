import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ASCII extends Base< string > implements Renderer< string > {
  public constructor ( options: RenderOptions< string > = {} ) {
    super( options, {
      token: ( { token: { type, value } } ) =>
        type === 'equal' ? value : `${ type === 'insert' ? '+' : '-' }[${ value }]`,
      lineNumber: ( { line: { number }, maxLineNumberWidth } ) =>
        String( number ).padStart( maxLineNumberWidth ),
      ending: ( { line: { ending: { original: o, modified: m } } } ) =>
        o === null || m === null || o === m ? '' : `[${ this.endingLabel( o ) } → ${ this.endingLabel( m ) }]`,
      line: ( {} ) => '',
      skip: ( { skip: { original: o, modified: m } } ) =>
        o ? `… L${ o.start }-${ o.start + o.length } …` : m ? `… L${ m.start }-${ m.start + m.length } …` : '…',

      lines: ( { lines } ) => lines.join( '\n' ),

      row: () => '',
      rows: ( { rows } ) => rows.join( '\n' ),

      header: ( { hunk: { header: { original, modified } } } ) =>
        `@@ -${ original.start },${ original.length } +${ modified.start },${ modified.length } @@`,
      magnitude: ( { hunk: { magnitude: { absolute, relative, percentage, boxes } } } ) => [
        absolute && this.signed( absolute.value ), relative && this.signed( Number( relative.ratio?.toFixed( 3 ) ) ),
        typeof percentage?.percentage === 'number' && `${ Number( percentage.percentage.toFixed( 3 ) ) }%`,
        boxes && `${ this.signed( boxes.insert ) } ${ this.signed( boxes.delete * (-1) ) } [${
          boxes.segments.map( ( n, i ) => '+-~ '[ i ].repeat( n ) ).join( '' ) }]`
      ].filter( Boolean ).join( ' ' ),
      hunk: ( { header, magnitude, lines } ) =>
        `${ header }${ magnitude.length ? `   ${ magnitude }` : '' }\n\n${ lines.join( '\n' ) }\n`,
      hunks: ( { hunks } ) => hunks.join( '\n\n' )
    } );
  }
}
