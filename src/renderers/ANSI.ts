import type { Renderer, RenderOptions } from '../types/renderer';
import { Base } from './Base';


export class ANSI extends Base< string > implements Renderer< string > {
  private escape ( value: string, code: string ) : string {
    return value ? `\x1b[${ code }m${ value }\x1b[0m` : '';
  }

  private metric ( value: number | null ) : string {
    return this.escape( this.signed( value ), value === null ? '90' : value > 0 ? '32' : value < 0 ? '31' : '90' );
  }

  public constructor ( options: RenderOptions< string > = {} ) {
    super( options, {
      token: ( value, type ) => type === 'insert' ? this.escape( value, '1;42;97' ) :
        type === 'delete' ? this.escape( value, '1;41;97' ) : value,
      lineNumber: ( number, width ) => this.escape( String( number ).padStart( width ), '2' ),
      ending: ( { original, modified } ) => original === null || modified === null || original === modified ? '' :
        this.escape( `[${ this.endingLabel( original ) } → ${ this.endingLabel( modified ) }]`, '33' ),
      line: ( number, tokens, ending, _, width, side ) =>
        `${ side === 'original' ? `${ number } ${ ' '.repeat( width ) }` : side === 'modified' ?
        `${ ' '.repeat( width ) } ${ number }` : `${ number } ${ number }` } ${ side === 'modified' ?
        this.escape( '+', '1;32' ) : side === 'original' ? this.escape( '-', '1;31' ) :
        ' ' } ${ tokens.join( '' ) }${ ending ? ` ${ ending }` : '' }`,

      lines: lines => lines.join( '\n' ),

      row: ( o, m ) => [ o, m ].filter( Boolean ).join( '\n' ) + ( ( o && ! m ) || ( ! o && m ) ? '\n' : '' ),
      rows: rows => rows.join( '\n' ),

      header: ( { original: o, modified: m } ) =>
        this.escape( `@@ -${ o.start },${ o.length } +${ m.start },${ m.length } @@`, '1;36' ),
      magnitude: ( { absolute, relative, percentage, boxes } ) => [
        absolute && this.metric( absolute.value ), relative && this.metric( relative.ratio ),
        typeof percentage?.percentage === 'number' && this.escape( `${ percentage.percentage }%`, '36' ),
        boxes && `${ this.metric( boxes.insert ) } ${ this.metric( boxes.delete * (-1) ) } ${ boxes.segments.map(
          ( n, i ) => this.escape( '■'.repeat( n ), [ '32', '31', '38;5;208', '90' ][ i ] ?? '90' )
        ).join( '' ) }`
      ].filter( Boolean ).join( ' ' ),
      hunk: ( header, lines, mag ) => `${ header }${ mag.length ? `  ${ mag }` : '' }\n${ lines.join( '\n\n' ) }\n`,
      hunks: hunks => hunks.join( '\n\n' )
    } );
  }
}
