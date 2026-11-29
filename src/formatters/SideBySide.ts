import type { Result } from '../types/engine';
import type { Formatter, SideBySideData, SideBySideRow } from '../types/formatter';
import { Base } from './Base';


export class SideBySide extends Base implements Formatter< SideBySideData > {
  public format ( result: Result ) : SideBySideData {
    const lines = this.getLines( result ), rows: SideBySideRow[] = [];

    for ( const line of lines ) {
      const { original, modified, operation: { original: os, modified: ms } } = line;

      rows.push( {
        original: original ? { number: os.start + 1, tokens: this.formatLine( line, 'original' ) } : null,
        modified: modified ? { number: ms.start + 1, tokens: this.formatLine( line, 'modified' ) } : null
      } );
    }

    return { granularity: this.granularity, rows };
  }
}
