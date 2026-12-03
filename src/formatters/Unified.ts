import { Magnitude } from '../core/Magnitude';
import type { Result } from '../types/engine';
import type { Formatter, UnifiedData, UnifiedOptions } from '../types/formatter';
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
        const magnitude = new Magnitude( hunk ), lines = hunk.lines.flatMap( line =>
          line.operation.type === 'change'
            ? [ this.getLine( line, 'original' ), this.getLine( line, 'modified' ) ]
            : [ this.getLine( line ) ]
        );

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
