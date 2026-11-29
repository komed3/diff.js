import { Magnitude } from '../core/Magnitude';
import type { Result } from '../types/engine';
import type { Formatter, InlineLine, UnifiedData, UnifiedOptions } from '../types/formatter';
import type { TokenMeta } from '../types/tokenizer';
import { Base } from './Base';


export class Unified< T extends TokenMeta = {} > extends Base< T > implements Formatter< UnifiedData< T >, T > {
  private readonly magnitudeOptions: UnifiedOptions[ 'magnitude' ];

  public constructor ( options: UnifiedOptions = {} ) {
    super( options );
    this.magnitudeOptions = options.magnitude;
  }

  public format ( result: Result< T > ) : UnifiedData< T > {
    const { absolute, relative, percentage, boxes } = this.magnitudeOptions ?? {};

    return {
      granularity: this.granularity,
      hunks: this.getHunks( result ).map( hunk => {
        const magnitude = new Magnitude( hunk ), lines: InlineLine[] = [];

        for ( const line of hunk.lines ) {
          const { type, original, modified } = line.operation;

          if ( type === 'change' ) lines.push(
            { number: original.start + 1, tokens: this.formatLine( line, 'original' ) },
            { number: modified.start + 1, tokens: this.formatLine( line, 'modified' ) }
          );

          else lines.push( {
            number: ( type === 'delete' ? original.start : modified.start ) + 1,
            tokens: this.formatLine( line )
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
