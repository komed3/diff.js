import type { Processor, Result } from '../types/engine';
import type { TokenMeta } from '../types/tokenizer';


export class Compare< T extends TokenMeta = {} > implements Processor< T > {
  public process ( result: Result< T > ) : Result< T > {
    return result;
  }
}
