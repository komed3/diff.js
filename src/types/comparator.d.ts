export interface Comparable< C = string > {
  value: C;
}

export interface Comparator< C extends Comparable > {
  equals: ( o: C, m: C ) => boolean;
  key?: ( value: C ) => unknown;
}

export interface ComparatorOptions {
  lineEndings?: boolean;
}

export type ComparatorType = 'exact' | 'whitespace' | 'collapsedWhitespace' | 'trimmed' | 'caseInsensitive' | 'unicode';
export type ComparatorFactory = < C extends Comparable > ( options?: ComparatorOptions ) => Comparator< C >;
