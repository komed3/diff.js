import type { Comparator } from '../types/comparator';
import type { EditScript, EngineContext, Processor, Result } from '../types/engine';
import type { Operation, OperationType, Range } from '../types/operation';
import type { Token, TokenMeta } from '../types/tokenizer';


export class Normalize< T extends TokenMeta = {} > implements Processor< T > {
  private add ( result: Operation[], type: OperationType, os: number, ol: number, ms: number, ml: number ) : void {
    result.push( { type, original: { start: os, length: ol }, modified: { start: ms, length: ml } } as Operation );
  }

  private normalize ( { original, modified, operations: source }: EditScript< T >, comparator: Comparator< Token< T > > ) : Operation[] {
    const operations = [ ...source ], result: Operation[] = [];
    let normalized = false;

    for ( let i = 0; i < operations.length; ) {
      if ( operations[ i ].type === 'equal' ) { result.push( operations[ i++ ] ), normalized = false; continue; }

      let oStart = Infinity, oEnd = -Infinity, mStart = Infinity, mEnd = -Infinity;

      const include = ( o: Range, m: Range ) => {
        oStart = Math.min( oStart, o.start ), oEnd = Math.max( oEnd, o.start + o.length );
        mStart = Math.min( mStart, m.start ), mEnd = Math.max( mEnd, m.start + m.length );
      };

      if ( ! normalized && result.at( -1 )?.type === 'equal' ) {
        const previous = result.pop()!;

        if ( previous.original.length > 1 ) result.push( { ...previous,
          original: { ...previous.original, length: previous.original.length - 1 },
          modified: { ...previous.modified, length: previous.modified.length - 1 }
        } as Operation );

        include(
          { start: previous.original.start + previous.original.length - 1, length: 1 },
          { start: previous.modified.start + previous.modified.length - 1, length: 1 }
        );
      }

      while ( i < operations.length && operations[ i ].type !== 'equal' ) {
        const operation = operations[ i++ ];
        include( operation.original, operation.modified );
      }

      if ( i < operations.length && operations[ i ].type === 'equal' ) {
        const next = operations[ i ];
        include( { start: next.original.start, length: 1 }, { start: next.modified.start, length: 1 } );

        if ( next.original.length === 1 ) i++;
        else operations[ i ] = { ...next,
          original: { ...next.original, start: next.original.start + 1, length: next.original.length - 1 },
          modified: { ...next.modified, start: next.modified.start + 1, length: next.modified.length - 1 }
        } as Operation;
      }

      const oLength = oEnd - oStart, mLength = mEnd - mStart;
      let prefix = 0, suffix = 0;

      while ( prefix < oLength && prefix < mLength && comparator.equals(
        original[ oStart + prefix ], modified[ mStart + prefix ]
      ) ) prefix++;

      while ( suffix < oLength - prefix && suffix < mLength - prefix && comparator.equals(
        original[ oEnd - suffix - 1 ], modified[ mEnd - suffix - 1 ]
      ) ) suffix++;

      if ( prefix + suffix === oLength && prefix + suffix === mLength ) {
        this.add( result, 'equal', oStart, oLength, mStart, mLength );
        normalized = true; continue;
      }

      if ( prefix ) this.add( result, 'equal', oStart, prefix, mStart, prefix );

      const oMiddle = oLength - prefix - suffix, mMiddle = mLength - prefix - suffix;

      if ( oMiddle ) this.add( result, 'delete', oStart + prefix, oMiddle, mStart + prefix, 0 );
      if ( mMiddle ) this.add( result, 'insert', oStart + prefix, 0, mStart + prefix, mMiddle );
      if ( suffix ) this.add( result, 'equal', oEnd - suffix, suffix, mEnd - suffix, suffix );

      normalized = true;
    }

    return result;
  }

  public process ( { script, ...result }: Result< T >, { tokenComparator }: EngineContext< T > ) : Result< T > {
    return { ...result, script: script.map( line => line.edit ? { ...line, edit: {
      ...line.edit, operations: this.normalize( line.edit, tokenComparator )
    } } : line ) };
  }
}
