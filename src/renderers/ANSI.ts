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
      token: ( { token: { type, value: v } } ) =>
        type === 'insert' ? this.escape( v, '1;42;97' ) : type === 'delete' ? this.escape( v, '1;41;97' ) : v,
      lineNumber: ( { line: { number }, maxLineNumberWidth } ) =>
        this.escape( String( number ).padStart( maxLineNumberWidth ), '2' ),
      ending: ( { line: { ending: { original: o, modified: m } } } ) => o === null || m === null || o === m ? '' :
        this.escape( `[${ this.endingLabel( o ) } → ${ this.endingLabel( m ) }]`, '33' ),
      line: ( { type, side, line: { type: lt }, number, tokens, ending, maxLineNumberWidth } ) =>
        `${ type === 'inline' ? number : `${ side === 'original' || type === 'unified' && lt !== 'insert' ?
        `${ number } ${ ' '.repeat( maxLineNumberWidth ) }` : `${ ' '.repeat( maxLineNumberWidth ) } ${ number }` } ${
          lt === 'insert' ? this.escape( '+', '32' ) : lt === 'delete' ? this.escape( '-', '31' ) : ' '
        }` } ${ lt === 'equal' ? this.escape( tokens.join( '' ), '2' ) : tokens.join( '' ) } ${ ending }`,
      skip: ( { skip: { original: o, modified: m } } ) => this.escape( o || m ? `\n… ${ [
        o && `O${ o.start }:${ o.start + o.length }`, m && `M${ m.start }:${ m.start + m.length }`
      ].filter( Boolean ).join( ' / ' ) } …\n` : '\n…\n', '2' ),

      lines: ( { lines } ) => lines.join( '\n' ),

      row: ( { original: o, modified: m } ) =>
        [ o, m ].filter( Boolean ).join( '\n' ) + ( o && ! m || ! o && m ? '\n' : '' ),
      rows: ( { rows } ) => rows.join( '\n' ),

      header: ( { hunk: { header: { original: o, modified: m } } } ) =>
        this.escape( `@@ -${ o.start },${ o.length } +${ m.start },${ m.length } @@`, '1;36' ),
      magnitude: ( { hunk: { magnitude: { absolute, relative, percentage: p, boxes } } } ) => [
        absolute && this.metric( absolute.value ), relative && this.metric( Number( relative.ratio?.toFixed( 3 ) ) ),
        typeof p?.percentage === 'number' && this.escape( `${ Number( p.percentage.toFixed( 3 ) ) }%`, '36' ),
        boxes && `${ this.metric( boxes.insert ) } ${ this.metric( boxes.delete * (-1) ) } ${ boxes.segments.map(
          ( n, i ) => this.escape( '■'.repeat( n ), [ '32', '31', '38;5;208', '90' ][ i ] ?? '90' )
        ).join( '' ) }`
      ].filter( Boolean ).join( ' ' ),
      hunk: ( { header, magnitude, lines } ) =>
        `${ header }${ magnitude.length ? `   ${ magnitude }` : '' }\n\n${ lines.join( '\n' ) }\n`,
      hunks: ( { hunks } ) => hunks.join( '\n\n' )
    } );
  }
}
