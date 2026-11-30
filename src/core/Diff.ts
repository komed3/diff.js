import type { DiffOptions } from '../types/diff';
import type { Result } from '../types/engine';
import type { TokenMeta } from '../types/tokenizer';
import { Engine } from './Engine';


export class Diff< T extends TokenMeta > {
  private readonly options: DiffOptions< T >;

  public readonly original: string;
  public readonly modified: string;
  public readonly result: Result< T >;

  private resolve ( options: DiffOptions< T > = {} ) : DiffOptions< T > {
    return {};
  }

  public constructor ( original: string, modified: string, options?: DiffOptions< T > ) {
    this.original = original, this.modified = modified, this.options = this.resolve( options );
    this.result = new Engine< T >( this.options.engine ).process( { original, modified } );
  }
}
