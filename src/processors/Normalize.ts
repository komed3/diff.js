import type { Comparator } from '../types/comparator';
import type { EditScript, EngineContext, Processor, Result } from '../types/engine';
import type { Operation, OperationType } from '../types/operation';
import type { Token, TokenMeta } from '../types/tokenizer';


export class Normalize< T extends TokenMeta = {} > implements Processor< T > {
  private add ( result: Operation[], type: OperationType, os: number, ol: number, ms: number, ml: number ) : void {
    result.push( { type, original: { start: os, length: ol }, modified: { start: ms, length: ml } } as Operation );
  }

  private normalize ( { original, modified, operations }: EditScript< T >, comparator: Comparator< Token< T > > ) : Operation[] {
    const result: Operation[] = [];

    for ( let i = 0; i < operations.length; ) {
      if ( operations[ i ].type === 'equal' ) { result.push( operations[ i++ ] ); continue }

      let oStart = Infinity, oEnd = -Infinity, mStart = Infinity, mEnd = -Infinity;

      while ( i < operations.length && operations[ i ].type !== 'equal' ) {
        const { original: o, modified: m } = operations[ i ]; i++;
        oStart = Math.min( oStart, o.start ), oEnd = Math.max( oEnd, o.start + o.length );
        mStart = Math.min( mStart, m.start ), mEnd = Math.max( mEnd, m.start + m.length );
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
        continue;
      }

      if ( prefix ) this.add( result, 'equal', oStart, prefix, mStart, prefix );

      const oMiddle = oLength - prefix - suffix, mMiddle = mLength - prefix - suffix;
      if ( oMiddle ) this.add( result, 'delete', oStart + prefix, oMiddle, mStart + prefix, 0 );
      if ( mMiddle ) this.add( result, 'insert', oStart + prefix, 0, mStart + prefix, mMiddle );
      if ( suffix ) this.add( result, 'equal', oEnd - suffix, suffix, mEnd - suffix, suffix );
    }

    return result;
  }

  public process ( { script, ...result }: Result< T >, { tokenComparator }: EngineContext< T > ) : Result< T > {
    return { ...result, script: script.map( line => line.edit ? { ...line, edit: {
      ...line.edit, operations: this.normalize( line.edit, tokenComparator )
    } } : line ) };
  }
}
