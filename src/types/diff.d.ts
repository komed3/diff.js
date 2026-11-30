import type { AlgorithmType } from './algorithm';
import type { Comparable, Comparator, ComparatorOptions, ComparatorType } from './comparator';
import type { UnifiedOptions } from './formatter';
import type { HeatmapOptions } from './heatmap';
import type { HunkOptions } from './hunk';
import type { Line } from './line';
import type { RenderOptions } from './renderer';
import type { SimilarityOptions } from './similarity';
import type { CustomTokenizerOptions, Token, Tokenizer, TokenizerOptions, TokenizerType, TokenMeta } from './tokenizer';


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
  engine?: {
    algorithm?: DiffAlgorithm;
    comparator?: DiffComparator< Line >;
    tokenizer?: DiffTokenizer< T >;
    tokenAlgorithm?: DiffAlgorithm;
    tokenComparator?: DiffComparator< Token< T > >;
  };
  format?: UnifiedOptions;
  render?: RenderOptions< string >;
  hunk?: HunkOptions;
  similarity?: SimilarityOptions;
  heatmap?: HeatmapOptions;
}
