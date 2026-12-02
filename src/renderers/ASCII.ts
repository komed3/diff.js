import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ASCII extends Base< string > implements Renderer< string > {
  public constructor ( options: RenderOptions< string > = {} ) {
    super( options, {
      token: ( value, type ) => `${ type === 'insert' ? '+[' : type === 'delete' ? '-[' : '' }${ value }${ type !== 'equal' ? ']' : '' }`,
      lineNumber: ( number, width ) => String( number ).padStart( width ),
      ending: ( { original, modified } ) => original === null || modified === null || original === modified ? '' :
        `[${ this.endingLabel( original ) } -> ${ this.endingLabel( modified ) }]`,
      line: ( number, tokens, ending, _, width, side ) => `${ side === 'original' ? `${ number } ${ ' '.repeat( width ) }` :
        side === 'modified' ? `${ ' '.repeat( width ) } ${ number }` : `${ number } ${ number }`
      }  ${ side === 'modified' ? '+' : side === 'original' ? '-' : ' ' }  ${ tokens.join( '' ) }${ ending ? ` ${ ending }` : '' }`,

      lines: lines => lines.join( '\n' ),

      row: ( o, m ) => [ o, m ].filter( Boolean ).join( '\n' ) + ( o && ! m || ! o && m ? '\n' : '' ),
      rows: rows => rows.join( '\n' ),

      header: ( { original: o, modified: m } ) => `@@ -${ o.start },${ o.length } +${ m.start },${ m.length } @@`,
      magnitude: ( { absolute, relative, percentage, boxes } ) => [
        absolute && this.signed( absolute.value ), relative && this.signed( relative.ratio ),
        typeof percentage?.percentage === 'number' && `${ percentage.percentage }%`,
        boxes && `${ this.signed( boxes.insert ) } ${ this.signed( boxes.delete * (-1) ) } [${ boxes.segments.map(
          ( n, i ) => '+-~ '[ i ].repeat( n ) ).join( '' )
        }]`
      ].filter( Boolean ).join( ' ' ),
      hunk: ( header, lines, mag ) => `${ header }${ mag.length ? `  ${ mag }` : '' }\n${ lines.join( '\n' ) }\n`,
      hunks: ( hunks ) => hunks.join( '\n\n' )
    } );
  }
}
