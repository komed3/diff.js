import { Myers } from '../algorithms/Myers';
import type { Algorithm } from '../types/algorithm';
import type { Comparator } from '../types/comparator';
import type { EngineOptions, Input, LineScript, PostProcessor, PostProcessorContext, Result } from '../types/engine';
import type { Line } from '../types/line';
import type { Token, Tokenizer, TokenMeta } from '../types/tokenizer';
import { COMPARATORS } from './Comparator';
import { LineParser } from './LineParser';


export class Engine< T extends TokenMeta = {} > {
  private readonly parser = new LineParser();
  private readonly context: PostProcessorContext< T >;
  private readonly postProcessors: PostProcessor< T >[];

  public constructor ( { algorithm, comparator, tokenizer, tokenAlgorithm, tokenComparator, postProcessors }: EngineOptions< T > = {} ) {
    algorithm ??= new Myers();
    this.postProcessors = postProcessors ?? [];

    this.context = {
      algorithm, tokenizer,
      comparator: comparator ?? COMPARATORS.exact< Line >(),
      tokenAlgorithm: tokenAlgorithm ?? algorithm,
      tokenComparator: tokenComparator ?? COMPARATORS.exact< Token< T > >()
    };
  }

  public process ( input: Input ) : Result< T > {
    const { algorithm, comparator, tokenizer, tokenAlgorithm, tokenComparator } = this.context;
    const original = this.parser.parse( input.original ), modified = this.parser.parse( input.modified );
    const operations = algorithm.diff( { original, modified, ...comparator } );
    const script: LineScript< T >[] = [], ins: [ number, number ][] = [], del: [ number, number ][] = [];

    const flush = () => {
      const count = Math.min( del.length, ins.length );

      for ( let i = 0; i < count; i++ ) {
        const [ o ] = del[ i ], [ m ] = ins[ i ];
        const entry: LineScript< T > = { original: original[ o ], modified: modified[ m ], operation: {
          type: 'change', original: { start: o, length: 1 }, modified: { start: m, length: 1 }
        } };

        if ( tokenizer ) {
          const a = tokenizer.tokenize( original[ o ].value ), b = tokenizer.tokenize( modified[ m ].value );
          entry.edit = { original: a, modified: b, operations: tokenAlgorithm.diff( {
            original: a, modified: b, ...tokenComparator
          } ) };
        }

        script.push( entry );
      }

      for ( let i = count; i < del.length; i++ ) {
        const [ index, at ] = del[ i ];
        script.push( { original: original[ index ], modified: null, operation: {
          type: 'delete', original: { start: index, length: 1 }, modified: { start: at, length: 0 }
        } } );
      }

      for ( let i = count; i < ins.length; i++ ) {
        const [ index, at ] = ins[ i ];
        script.push( { original: null, modified: modified[ index ], operation: {
          type: 'insert', original: { start: at, length: 0 }, modified: { start: index, length: 1 }
        } } );
      }

      del.length = ins.length = 0;
    };

    for ( const { type, original: o, modified: m } of operations ) {
      if ( type === 'equal' ) {
        flush();

        for ( let i = 0; i < o.length; i++ ) {
          const oi = o.start + i, mi = m.start + i;
          script.push( { original: original[ oi ], modified: modified[ mi ], operation: {
            type: 'equal', original: { start: oi, length: 1 }, modified: { start: mi, length: 1 }
          } } );
        }
      }

      else if ( type === 'delete' ) for ( let i = 0; i < o.length; i++ ) del.push( [ o.start + i, m.start ] );
      else if ( type === 'insert' ) for ( let i = 0; i < m.length; i++ ) ins.push( [ m.start + i, o.start ] );
    }

    flush();

    let result: Result< T > = { ...input, script };
    for ( const p of this.postProcessors ) result = p.process( result, this.context );
    return result;
  }
}
