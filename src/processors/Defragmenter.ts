import type { PostProcessor, Result } from '../types/engine';
import type { Operation } from '../types/operation';
import type { TokenMeta } from '../types/tokenizer';


export class Defragmenter< T extends TokenMeta = {} > implements PostProcessor< T > {
  private readonly maxGap: number;
}
