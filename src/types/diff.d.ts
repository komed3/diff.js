import type { AlgorithmType } from './algorithm';
import type { Comparable, Comparator, ComparatorOptions, ComparatorType } from './comparator';
import type { EngineOptions } from './engine';
import type { CustomTokenizerOptions, Tokenizer, TokenizerOptions, TokenizerType, TokenMeta } from './tokenizer';


export type DiffAlgorithm = AlgorithmType | Algorithm | ( new () => Algorithm );

export type DiffComparator< T extends Comparable > =
  | ComparatorType | Comparator< T >
  | { type: ComparatorType; options?: ComparatorOptions };

export type DiffTokenizer< T extends TokenMeta = {} > =
  | TokenizerType | Tokenizer< T >
  | ( new ( options?: TokenizerOptions ) => Tokenizer< T > )
  | { type: TokenizerType; options?: TokenizerOptions }
  | { type: 'custom'; options: CustomTokenizerOptions< T > };

export interface DiffOptions< T extends TokenMeta > {
  engine?: EngineOptions< T >;
}
