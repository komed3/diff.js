import { Inline } from '../formatters/Inline';
import type { Result } from '../types/engine';
import type { FormatterOptions, InlineData } from '../types/formatter';
import { Output } from './Output';


export class Format {
  public constructor ( private readonly result: Result ) {}

  public inline ( options: FormatterOptions ) : Output< InlineData > {
    return new Output( new Inline( options ).format( this.result ) );
  }
}
