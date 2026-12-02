import type { Comparator } from '../types/comparator';
import type { EditScript, EngineContext, Processor, Result } from '../types/engine';
import type { Operation } from '../types/operation';
import type { Token, TokenMeta } from '../types/tokenizer';


export class Normalize< T extends TokenMeta = {} > implements Processor< T > {
  private normalize ( { original, modified, operations }: EditScript< T >, comparator: Comparator< Token< T > > ) : Operation[] {
    const result: Operation[] = [];

    return result;
  }

  public process ( { script, ...result }: Result< T >, { tokenComparator }: EngineContext< T > ) : Result< T > {
    return { ...result, script: script.map( line => line.edit ? { ...line, edit: {
      ...line.edit, operations: this.normalize( line.edit, tokenComparator )
    } } : line ) };
  }
}
