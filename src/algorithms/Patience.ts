import type { Algorithm } from '../types/algorithm';
import type { Comparable } from '../types/comparator';
import type { Sequence } from '../types/context';
import type { Operation } from '../types/operation';
import { anchoredDiff } from './internal/anchoredDiff';
import { findAnchors } from './internal/findAnchors';
import { longestIncreasingSubsequence } from './internal/longestIncreasingSubsequence';


export class Patience implements Algorithm {
  public diff < C extends Comparable > ( seq: Sequence< C > ) : Operation[] {
    return anchoredDiff( seq, ( s, bounds ) => longestIncreasingSubsequence( findAnchors( s, bounds ) ) );
  }
}
