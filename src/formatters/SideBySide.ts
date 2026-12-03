import type { Result } from '../types/engine';
import type { Formatter, SideBySideData, SideBySideRow } from '../types/formatter';
import { Base } from './Base';


export class SideBySide extends Base implements Formatter< SideBySideData > {
  public format ( result: Result ) : SideBySideData {
    const lines = this.getLines( result ), rows: SideBySideRow[] = [];

    for ( const line of lines ) {
      const { original, modified, operation: { type, original: os, modified: ms } } = line;
      const ending = this.getEnding( line );

      rows.push( { original: original ? {
        number: os.start + 1, type: type === 'change' ? 'delete' : type,
        tokens: this.formatLine( line, 'original' ), ending
      } : null, modified: modified ? {
        number: ms.start + 1, type: type === 'change' ? 'insert' : type,
        tokens: this.formatLine( line, 'modified' ), ending
      } : null } );
    }

    return { granularity: this.granularity, rows };
  }
}