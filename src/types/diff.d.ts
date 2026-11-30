import type { Algorithm, Algorithms } from './algorithm';
import type { Comparable, Comparator, ComparatorOptions, Comparators } from './comparator';
import type { EngineOptions } from './engine';
import type { UnifiedOptions } from './formatter';
import type { Line } from './line';
import type { RenderOptions } from './renderer';
import type { CustomTokenizerOptions, Token, TokenMeta, Tokenizer, TokenizerOptions, Tokenizers } from './tokenizer';


export type DiffAlgorithm = Algorithms | Algorithm | ( new () => Algorithm );

export type DiffComparator< T extends Comparable > =
  | Comparators | Comparator< T >
  | { type: Comparators; options?: ComparatorOptions };

export type DiffTokenizer< T extends TokenMeta = {} > =
  | Tokenizers | Tokenizer< T >
  | ( new ( options?: TokenizerOptions ) => Tokenizer< T > )
  | { type: Tokenizers; options?: TokenizerOptions }
  | { type: 'custom'; options: CustomTokenizerOptions< T > };

export interface DiffOptions< T extends TokenMeta = {} > {
  compare?: {
    algorithm?: DiffAlgorithm;
    comparator?: DiffComparator< Line >;
    tokenizer?: DiffTokenizer< T >;
    tokenAlgorithm?: DiffAlgorithm;
    tokenComparator?: DiffComparator< Token< T > >;
  };
  format?: UnifiedOptions;
  render?: RenderOptions< string >;
}

export interface ResolvedDiffOptions< T extends TokenMeta = {} > {
  compare: EngineOptions< T >;
  format: UnifiedOptions;
  render: RenderOptions< string >;
}
