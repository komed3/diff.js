import type { EngineContext, Processor, Result } from '../types/engine';
import type { TokenMeta } from '../types/tokenizer';


export class Normalize< T extends TokenMeta = {} > implements Processor< T > {
  public process ( result: Result< T >, {}: EngineContext< T > ) : Result< T > {
    return result;
  }
}
