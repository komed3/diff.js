import type { PostProcessor, Result } from '../types/engine';
import type { Operation } from '../types/operation';
import type { TokenMeta } from '../types/tokenizer';
import { assertOption } from '../utils/assert';


export class Defragmenter< T extends TokenMeta = {} > implements PostProcessor< T > {
  private readonly maxGap: number;

  public constructor ( { maxGap = 1 }: { maxGap?: number } = {} ) {
    assertOption( Number.isInteger( maxGap ) && maxGap >= 0, 'maxGap' );
    this.maxGap = maxGap;
  }

  public process ( result: Result< T > ) : Result< T > {
    return result;
  }
}
