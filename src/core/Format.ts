import { Inline } from '../formatters/Inline';
import { SideBySide } from '../formatters/SideBySide';
import { Unified } from '../formatters/Unified';
import type { Result } from '../types/engine';
import type { FormatterOptions, FormatterType, InlineData, SideBySideData, UnifiedData } from '../types/formatter';
import { Output } from './Output';


export class Format {
  public constructor ( private readonly result: Result ) {}

  public inline ( options?: FormatterOptions ) : Output< InlineData > {
    return new Output( new Inline( options ).format( this.result ) );
  }

  public sideBySide ( options?: FormatterOptions ) : Output< SideBySideData > {
    return new Output( new SideBySide( options ).format( this.result ) );
  }

  public unified ( options?: FormatterOptions ) : Output< UnifiedData > {
    return new Output( new Unified( options ).format( this.result ) );
  }

  public format ( type: FormatterType, options?: FormatterOptions ) {
    switch ( type ) {
      case 'line': return this.inline( options );
      case 'sideBySide': return this.sideBySide( options );
      case 'unified': return this.unified( options );

      default: throw new TypeError( `Invalid formatter type: ${ type }` );
    }
  }
}
