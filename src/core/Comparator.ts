import type { Comparable, Comparator, ComparatorFactory, ComparatorOptions, ComparatorType } from '../types/comparator';


const ending = ( value: Comparable ) : string | undefined =>
  'offset' in value && 'contentEnd' in value && 'end' in value && 'ending' in value &&
  typeof value.ending === 'string' ? value.ending : undefined;


export const createComparator = < C extends Comparable = Comparable > (
  normalize: ( value: string ) => string, { lineEndings = true }: ComparatorOptions = {}
) : Comparator< C > => ( {
  equals: ( o, m ) => normalize( o.value ) === normalize( m.value ) && ( ! lineEndings || ending( o ) === ending( m ) ),
  key: v => {
    const value = normalize( v.value );
    return lineEndings ? `${ value.length }:${ value }${ ending( v ) ?? '' }` : value;
  }
} );


export const COMPARATORS = {
  exact: < C extends Comparable = Comparable > ( options: ComparatorOptions = {} ) =>
    createComparator< C >( v => v, options ),
  whitespace: < C extends Comparable = Comparable > ( options: ComparatorOptions = {} ) =>
    createComparator< C >( v => v.replace( /\s/gu, '' ), options ),
  collapsedWhitespace: < C extends Comparable = Comparable > ( options: ComparatorOptions = {} ) =>
    createComparator< C >( v => v.trim().replace( /\s+/gu, ' ' ), options ),
  trimmed: < C extends Comparable = Comparable > ( options: ComparatorOptions = {} ) =>
    createComparator< C >( v => v.trim(), options ),
  caseInsensitive: < C extends Comparable = Comparable > ( options: ComparatorOptions = {} ) =>
    createComparator< C >( v => v.toLowerCase(), options ),
  unicode: < C extends Comparable = Comparable > ( options: ComparatorOptions = {} ) =>
    createComparator< C >( v => v.normalize( 'NFC' ), options )
} as const satisfies Record< ComparatorType, ComparatorFactory >;
