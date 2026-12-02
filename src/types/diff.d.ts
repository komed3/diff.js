import type { Algorithm, AlgorithmType } from './algorithm';
import type { Comparable, Comparator, ComparatorOptions, ComparatorType } from './comparator';
import type { EngineOptions, PostProcessor, PostProcessorType } from './engine';
import type { UnifiedOptions } from './formatter';
import type { HeatmapOptions } from './heatmap';
import type { HunkOptions } from './hunk';
import type { Line } from './line';
import type { RenderOptions } from './renderer';
import type { SimilarityOptions } from './similarity';
import type { CustomTokenizerOptions, Token, Tokenizer, TokenizerOptions, TokenizerType, TokenMeta } from './tokenizer';


export type DiffAlgorithm = AlgorithmType | Algorithm | ( new () => Algorithm );

export type DiffComparator< C extends Comparable > =
  | ComparatorType | Comparator< C >
  | { type: ComparatorType; options?: ComparatorOptions };

export type DiffTokenizer< T extends TokenMeta = {} > =
  | TokenizerType | Tokenizer< T >
  | ( new ( options?: TokenizerOptions ) => Tokenizer< T > )
  | { type: TokenizerType; options?: TokenizerOptions }
  | { type: 'custom'; options: CustomTokenizerOptions< T > };

export type DiffPostProcessor< T extends TokenMeta = {} > =
  | PostProcessorType | PostProcessor< T >
  | ( new () => PostProcessor< T > );

interface BaseOptions {
  format?: UnifiedOptions;
  render?: RenderOptions< string >;
  hunk?: HunkOptions;
  similarity?: SimilarityOptions;
  heatmap?: HeatmapOptions;
}

export interface DiffOptions< T extends TokenMeta = {} > extends BaseOptions {
  engine?: {
    algorithm?: DiffAlgorithm;
    comparator?: DiffComparator< Line >;
    tokenizer?: DiffTokenizer< T >;
    tokenAlgorithm?: DiffAlgorithm;
    tokenComparator?: DiffComparator< Token< T > >;
    postProcessors?: DiffPostProcessor< T >[];
  };
}

export interface ResolvedDiffOptions< T extends TokenMeta = {} > extends BaseOptions {
  engine?: EngineOptions< T >;
}
