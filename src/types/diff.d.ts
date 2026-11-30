import type { Algorithm, Algorithms } from './algorithm';
import type { Comparable, Comparator, ComparatorOptions, Comparators } from './comparator';
import type { EngineOptions } from './engine';
import type { UnifiedOptions } from './formatter';
import type { HeatmapOptions } from './heatmap';
import type { HunkOptions } from './hunk';
import type { Line } from './line';
import type { MagnitudeBoxesOptions, MagnitudeOptions, MagnitudePercentageOptions } from './magnitude';
import type { RenderOptions } from './renderer';
import type { SimilarityOptions } from './similarity';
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

export interface DiffMagnitudeOptions {
  absolute?: MagnitudeOptions;
  relative?: MagnitudeOptions;
  percentage?: MagnitudePercentageOptions;
  boxes?: MagnitudeBoxesOptions;
}

export interface DiffOptions< T extends TokenMeta = {}, O = string > {
  compare?: {
    algorithm?: DiffAlgorithm;
    comparator?: DiffComparator< Line >;
    tokenizer?: DiffTokenizer< T >;
    tokenAlgorithm?: DiffAlgorithm;
    tokenComparator?: DiffComparator< Token< T > >;
  };
  format?: UnifiedOptions;
  render?: RenderOptions< O >;
  hunk?: HunkOptions;
  magnitude?: DiffMagnitudeOptions;
  heatmap?: HeatmapOptions;
  similarity?: SimilarityOptions;
}

export interface ResolvedDiffOptions< T extends TokenMeta = {}, O = string > {
  compare: EngineOptions< T >;
  format?: UnifiedOptions;
  render?: RenderOptions< O >;
  hunk?: HunkOptions;
  magnitude?: DiffMagnitudeOptions;
  heatmap?: HeatmapOptions;
  similarity?: SimilarityOptions;
}
