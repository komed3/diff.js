import { Myers } from '../algorithms/Myers';
import { Compare } from '../processors/Compare';
import type { EngineContext, EngineOptions, Input, Processor, Result } from '../types/engine';
import type { Line } from '../types/line';
import type { Token, TokenMeta } from '../types/tokenizer';
import { COMPARATORS } from './Comparator';


export class Engine< T extends TokenMeta = {} > {
  private readonly context: EngineContext< T >;
  private readonly processors: Processor< T >[];

  public constructor ( {
    algorithm = new Myers(), comparator, tokenizer, tokenAlgorithm,
    tokenComparator, processors = [ new Compare() ]
  }: EngineOptions< T > = {} ) {
    this.processors = [ ...processors ?? [] ];

    this.context = {
      algorithm, tokenizer, comparator: comparator ?? COMPARATORS.exact< Line >(),
      tokenAlgorithm: tokenAlgorithm ?? algorithm,
      tokenComparator: tokenComparator ?? COMPARATORS.exact< Token< T > >()
    };
  }

  public process ( input: Input ) : Result< T > {
    let result: Result< T > = { ...input, script: [] };
    for ( const p of this.processors ) result = p.process( result, this.context );

    return result;
  }
}
