import type { PostProcessor, Result } from '../types/engine';
import type { Operation } from '../types/operation';
import type { TokenMeta } from '../types/tokenizer';
import { assertOption } from '../utils/assert';


export class Defragmenter< T extends TokenMeta = {} > implements PostProcessor< T > {
  private readonly maxGap: number;

  private defragment ( operations: Operation[] ) : Operation[] {
    const result: Operation[] = [];

    for ( let i = 0; i < operations.length; ) {
      if ( operations[ i ].type === 'equal' ) { result.push( operations[ i++ ] ); continue }

      const group: Operation[] = [ operations[ i++ ] ];
      let merged = false;

      while ( i < operations.length ) {
        if ( operations[ i ].type !== 'equal' ) { group.push( operations[ i++ ] ); continue }

        let j = i, gap = 0;
        while ( j < operations.length && operations[ j ].type === 'equal' ) gap += operations[ j++ ].original.length;
        if ( gap > this.maxGap || j === operations.length ) break;

        group.push( ...operations.slice( i, j ) );
        merged = true, i = j;
      }

      if ( ! merged ) { result.push( ...group ); continue }

      let oStart = Infinity, oEnd = -Infinity, mStart = Infinity, mEnd = -Infinity;

      for ( const { original, modified } of group ) {
        oStart = Math.min( oStart, original.start ), oEnd = Math.max( oEnd, original.start + original.length );
        mStart = Math.min( mStart, modified.start ), mEnd = Math.max( mEnd, modified.start + modified.length );
      }

      result.push(
        { type: 'delete', original: { start: oStart, length: oEnd - oStart }, modified: { start: mStart, length: 0 } },
        { type: 'insert', original: { start: oEnd, length: 0 }, modified: { start: mStart, length: mEnd - mStart } }
      );
    }

    return result;
  }

  public constructor ( { maxGap = 1 }: { maxGap?: number } = {} ) {
    assertOption( Number.isInteger( maxGap ) && maxGap >= 0, 'maxGap' );
    this.maxGap = maxGap;
  }

  public process ( result: Result< T > ) : Result< T > {
    return { ...result, script: result.script.map( line => line.edit ? {
      ...line, edit: { ...line.edit, operations: this.defragment( line.edit.operations ) }
    } : line ) };
  }
}
