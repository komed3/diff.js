import type { Result } from '../types/engine';
import type { Formatter, InlineData, InlineLine, SkipRange } from '../types/formatter';
import { Base } from './Base';


export class Inline extends Base implements Formatter< InlineData > {
  public format ( result: Result ) : InlineData {
    const lines: ( SkipRange | InlineLine )[] = [];
    for ( const line of this.getLines( result ) ) lines.push( 'operation' in line ? this.getLine( line ) : line );
    return { granularity: this.granularity, lines };
  }
}
