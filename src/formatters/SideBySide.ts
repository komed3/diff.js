import type { Result } from '../types/engine';
import type { Formatter, SideBySideData, SideBySideRow, SkipRange } from '../types/formatter';
import { Base } from './Base';


export class SideBySide extends Base implements Formatter< SideBySideData > {
  public format ( result: Result ) : SideBySideData {
    const rows: ( SkipRange | SideBySideRow )[] = [];

    for ( const line of this.getLines( result ) ) rows.push( 'operation' in line ? {
      original: line.original ? this.getLine( line, 'original' ) : null,
      modified: line.modified ? this.getLine( line, 'modified' ) : null
    } : line );

    return { granularity: this.granularity, rows };
  }
}
