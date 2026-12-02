import type { Comparator } from '../types/comparator';
import type { EditScript, EngineContext, Processor, Result } from '../types/engine';
import type { Operation } from '../types/operation';
import type { Token, TokenMeta } from '../types/tokenizer';


export class Normalize< T extends TokenMeta = {} > implements Processor< T > {
  private normalize ( { original, modified, operations }: EditScript< T >, comparator: Comparator< Token< T > > ) : Operation[] {
    const result: Operation[] = [];

    for ( let i = 0; i < operations.length; ) {
      if ( operations[ i ].type === 'equal' ) {
        result.push( operations[ i++ ] );
        continue;
      }

      let oStart = Infinity, oEnd = -Infinity, mStart = Infinity, mEnd = -Infinity;

      while ( i < operations.length && operations[ i ].type !== 'equal' ) {
        const { original: o, modified: m } = operations[ i++ ];

        oStart = Math.min( oStart, o.start );
        oEnd = Math.max( oEnd, o.start + o.length );
        mStart = Math.min( mStart, m.start );
        mEnd = Math.max( mEnd, m.start + m.length );
      }

      const oLength = oEnd - oStart, mLength = mEnd - mStart;
      let prefix = 0, suffix = 0;

      while ( prefix < oLength && prefix < mLength &&
        comparator.equals( original[ oStart + prefix ], modified[ mStart + prefix ] ) ) prefix++;

      while ( suffix < oLength - prefix && suffix < mLength - prefix &&
        comparator.equals( original[ oEnd - suffix - 1 ], modified[ mEnd - suffix - 1 ] ) ) suffix++;

      if ( prefix + suffix === oLength && prefix + suffix === mLength ) {
        result.push( {
          type: 'equal',
          original: { start: oStart, length: oLength },
          modified: { start: mStart, length: mLength }
        } );
        continue;
      }

      if ( prefix ) result.push( {
        type: 'equal',
        original: { start: oStart, length: prefix },
        modified: { start: mStart, length: prefix }
      } );

      const oMiddle = oLength - prefix - suffix;
      const mMiddle = mLength - prefix - suffix;

      if ( oMiddle ) result.push( {
        type: 'delete',
        original: { start: oStart + prefix, length: oMiddle },
        modified: { start: mStart + prefix, length: 0 }
      } );

      if ( mMiddle ) result.push( {
        type: 'insert',
        original: { start: oStart + prefix, length: 0 },
        modified: { start: mStart + prefix, length: mMiddle }
      } );

      if ( suffix ) result.push( {
        type: 'equal',
        original: { start: oEnd - suffix, length: suffix },
        modified: { start: mEnd - suffix, length: suffix }
      } );
    }

    return result;
  }

  public process ( { script, ...result }: Result< T >, { tokenComparator }: EngineContext< T > ) : Result< T > {
    return { ...result, script: script.map( line => line.edit ? { ...line, edit: {
      ...line.edit, operations: this.normalize( line.edit, tokenComparator )
    } } : line ) };
  }
}
