import type { Algorithm, AlgorithmType } from './algorithm';
import type { Comparable, Comparator, ComparatorOptions, ComparatorType } from './comparator';
import type { EngineOptions, Processor, ProcessorType } from './engine';
import type { FormatterData, UnifiedOptions } from './formatter';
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

export type DiffProcessor< T extends TokenMeta = {} > =
  | ProcessorType | Processor< T >
  | ( new () => Processor< T > );

interface BaseOptions {
  format?: UnifiedOptions;
  render?: RenderOptions< FormatterData, string >;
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
    processors?: DiffProcessor< T >[];
  };
}

export interface ResolvedDiffOptions< T extends TokenMeta = {} > extends BaseOptions {
  engine?: EngineOptions< T >;
}
