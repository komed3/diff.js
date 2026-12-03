import { Magnitude } from '../core/Magnitude';
import type { Result } from '../types/engine';
import type { Formatter, InlineLine, UnifiedData, UnifiedOptions } from '../types/formatter';
import { Base } from './Base';


export class Unified extends Base implements Formatter< UnifiedData > {
  private readonly magnitudeOptions: UnifiedOptions[ 'magnitude' ];

  public constructor ( options: UnifiedOptions = {} ) {
    super( options );
    this.magnitudeOptions = options.magnitude;
  }

  public format ( result: Result ) : UnifiedData {
    const { absolute, relative, percentage, boxes } = this.magnitudeOptions ?? {};

    return {
      granularity: this.granularity,
      hunks: this.getHunks( result ).map( hunk => {
        const magnitude = new Magnitude( hunk ), lines: InlineLine[] = [];

        for ( const line of hunk.lines ) {
          const { type, original, modified } = line.operation, ending = this.getEnding( line );

          if ( type === 'change' ) lines.push(
            { number: original.start + 1, type: 'delete', tokens: this.formatLine( line, 'original' ), ending },
            { number: modified.start + 1, type: 'insert', tokens: this.formatLine( line, 'modified' ), ending }
          );

          else lines.push( {
            number: ( type === 'delete' ? original.start : modified.start ) + 1,
            type, tokens: this.formatLine( line ), ending
          } );
        }

        return { ...hunk, lines, magnitude: {
          ...( absolute ? { absolute: magnitude.absolute( absolute ) } : {} ),
          ...( relative ? { relative: magnitude.relative( relative ) } : {} ),
          ...( percentage ? { percentage: magnitude.percentage( percentage ) } : {} ),
          ...( boxes ? { boxes: magnitude.boxes( boxes ) } : {} )
        } };
      } )
    };
  }
}
