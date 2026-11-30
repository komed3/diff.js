import type { Comparable } from './comparator';
import type { Sequence } from './context';
import type { Operation } from './operation';


export type AlgorithmType = 'myers' | 'lcs' | 'huntSzymanski' | 'histogram' | 'patience';

export interface Algorithm {
  diff < T extends Comparable > ( seq: Sequence< T > ) : Operation[];
}
