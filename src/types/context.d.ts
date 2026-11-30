import type { Comparable, Comparator } from './comparator';
import type { Operation } from './operation';


export interface Sequence< C extends Comparable > extends Comparator< C > {
  original: readonly C[];
  modified: readonly C[];
}

export interface Bounds {
  oStart: number;
  oEnd: number;
  mStart: number;
  mEnd: number;
}

export interface Context< C extends Comparable > {
  seq: Sequence< C >;
  bounds: Bounds;
  pushEdit: ( type: 0 | 1 | 2 ) => void;
  finish: () => Operation[];
}
