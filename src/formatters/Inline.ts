import type { Result } from '../types/engine';
import type { Formatter, InlineData, InlineLine } from '../types/formatter';
import { Base } from './Base';


export class Inline extends Base implements Formatter< InlineData > {
  public format ( result: Result ) : InlineData {
    const lines = this.getLines( result ), output: InlineLine[] = [];

    for ( const line of lines ) output.push( {
      number: ( line.operation.type === 'delete' ? line.operation.original.start : line.operation.modified.start ) + 1,
      type: line.operation.type, tokens: this.formatLine( line ), ending: this.getEnding( line )
    } );

    return { granularity: this.granularity, lines: output };
  }
}
