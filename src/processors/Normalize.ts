import type { EngineContext, Processor, Result } from '../types/engine';
import type { TokenMeta } from '../types/tokenizer';


export class Normalize< T extends TokenMeta = {} > implements Processor< T > {
  public process ( { script, ...result }: Result< T >, { tokenComparator }: EngineContext< T > ) : Result< T > {
    return { ...result, script: script.map( line => line.edit ? { ...line, edit: { ...line.edit,
      operations: this.normalize( line.edit.original, line.edit.modified, line.edit.operations, tokenComparator )
    } } : line ) };
  }
}
