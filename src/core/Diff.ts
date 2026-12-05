import { Histogram } from '../algorithms/Histogram';
import { HuntSzymanski } from '../algorithms/HuntSzymanski';
import { LCS } from '../algorithms/LCS';
import { Myers } from '../algorithms/Myers';
import { Patience } from '../algorithms/Patience';
import { Inline } from '../formatters/Inline';
import { SideBySide } from '../formatters/SideBySide';
import { Unified } from '../formatters/Unified';
import { Compare } from '../processors/Compare';
import { Defragment } from '../processors/Defragment';
import { Normalize } from '../processors/Normalize';
import { Character } from '../tokenizers/Character';
import { Custom } from '../tokenizers/Custom';
import { Word } from '../tokenizers/Word';
import type { Algorithm } from '../types/algorithm';
import type { Comparable, Comparator } from '../types/comparator';
import type { DiffAlgorithm, DiffComparator, DiffOptions, DiffProcessor, DiffTokenizer, ResolvedDiffOptions } from '../types/diff';
import type { Processor, Result } from '../types/engine';
import type { FormatterOptions, FormatterType, InlineData, SideBySideData, UnifiedData, UnifiedOptions } from '../types/formatter';
import type { HeatmapData, HeatmapOptions } from '../types/heatmap';
import type { HunkData, HunkOptions } from '../types/hunk';
import type { SimilarityOptions } from '../types/similarity';
import type { TokenMeta, Tokenizer } from '../types/tokenizer';
import { Analyzer } from './Analyzer';
import { COMPARATORS } from './Comparator';
import { Engine } from './Engine';
import { Heatmap } from './Heatmap';
import { Hunk } from './Hunk';
import { Output } from './Output';
import { Similarity } from './Similarity';


export const ALGORITHMS = { myers: Myers, lcs: LCS, huntSzymanski: HuntSzymanski, histogram: Histogram, patience: Patience } as const;
export const TOKENIZERS = { word: Word, character: Character } as const;
export const PROZESSORS = { compare: Compare, defragment: Defragment, normalize: Normalize } as const;


export class Diff< T extends TokenMeta = {} > {
  private readonly options: ResolvedDiffOptions< T >;

  public readonly original: string;
  public readonly modified: string;
  public readonly result: Result< T >;

  private algorithm ( value?: DiffAlgorithm ) : Algorithm | undefined {
    if ( value === undefined ) return undefined;

    if ( typeof value === 'function' ) return new value();
    if ( typeof value === 'string' && value in ALGORITHMS ) return new ALGORITHMS[ value ]();
    if ( typeof value === 'object' && value !== null ) return value;

    throw new TypeError( `Invalid diff algorithm: ${ JSON.stringify( value ) }` );
  }

  private comparator < C extends Comparable > ( value?: DiffComparator< C > ) : Comparator< C > | undefined {
    if ( value === undefined ) return undefined;

    const config = typeof value === 'string' ? { type: value } : value;
    if ( 'equals' in config && typeof config.equals === 'function' ) return config;
    if ( 'type' in config && config.type in COMPARATORS ) return COMPARATORS[ config.type ]< C >( config.options );

    throw new TypeError( `Invalid comparator: ${ JSON.stringify( value ) }` );
  }

  private tokenizer ( value?: DiffTokenizer< T > ) : Tokenizer< T > | undefined {
    if ( value === undefined ) return undefined;

    if ( typeof value === 'function' ) return new value();
    if ( typeof value === 'string' && value in TOKENIZERS ) return new TOKENIZERS[ value ]() as unknown as Tokenizer< T >;

    if ( typeof value === 'object' && value !== null ) return 'tokenize' in value
      ? value : value.type === 'custom' ? new Custom< T >( value.options )
      : new TOKENIZERS[ value.type ]( value.options ) as unknown as Tokenizer< T >;

    throw new TypeError( `Invalid tokenizer: ${ JSON.stringify( value ) }` );
  }

  private processors ( values?: DiffProcessor< T >[] ) : Processor< T >[] | undefined {
    if ( values === undefined ) return undefined;

    return values.map( v => {
      if ( typeof v === 'string' && v in PROZESSORS ) return new PROZESSORS[ v ]();
      if ( typeof v === 'function' ) return new v();
      if ( typeof v === 'object' && v !== null && 'process' in v && typeof v.process === 'function' ) return v;

      throw new TypeError( `Invalid post-processor: ${ JSON.stringify( v ) }` );
    } );
  }

  private resolve ( { engine, format, ...options }: DiffOptions< T > = {} ) : ResolvedDiffOptions< T > {
    return { ...options, format: { granularity: 'token', magnitude: { boxes: {} }, ...format }, engine: engine && {
      algorithm: this.algorithm( engine.algorithm ), comparator: this.comparator( engine.comparator ),
      tokenizer: this.tokenizer( engine.tokenizer ), tokenAlgorithm: this.algorithm( engine.tokenAlgorithm ),
      tokenComparator: this.comparator( engine.tokenComparator ), processors: this.processors( engine.processors )
    } };
  }

  public constructor ( original: string, modified: string, options?: DiffOptions< T > ) {
    this.original = original, this.modified = modified, this.options = this.resolve( options );
    this.result = new Engine< T >( this.options.engine ).process( { original, modified } );
  }

  public hunks ( options?: HunkOptions ) : HunkData< T >[] {
    return new Hunk( { ...this.options.hunk, ...options } ).create( this.result );
  }

  public analyze () : Analyzer {
    return new Analyzer( this.result );
  }

  public similarity ( options?: SimilarityOptions ) : Similarity {
    return new Similarity( this.result, { ...this.options.similarity, ...options } );
  }

  public heatmap ( options?: HeatmapOptions ) : HeatmapData {
    return new Heatmap( { ...this.options.heatmap, ...options } ).create( this.result );
  }

  public inline ( options?: FormatterOptions ) : Output< InlineData > {
    const { format, render } = this.options;
    return new Output( new Inline( { ...format, ...options } ).format( this.result ), render );
  }

  public sideBySide ( options?: FormatterOptions ) : Output< SideBySideData > {
    const { format, render } = this.options;
    return new Output( new SideBySide( { ...format, ...options } ).format( this.result ), render );
  }

  public unified ( options?: UnifiedOptions ) : Output< UnifiedData > {
    const { format, render } = this.options;
    return new Output( new Unified( { ...format, ...options } ).format( this.result ), render );
  }

  public format ( type: 'inline', options?: FormatterOptions ) : Output< InlineData >;
  public format ( type: 'sideBySide', options?: FormatterOptions ) : Output< SideBySideData >;
  public format ( type: 'unified', options?: UnifiedOptions ) : Output< UnifiedData >;

  public format ( type: FormatterType, options?: FormatterOptions | UnifiedOptions ) {
    switch ( type ) {
      case 'inline': return this.inline( options );
      case 'sideBySide': return this.sideBySide( options );
      case 'unified': return this.unified( options );

      default: throw new TypeError( `Invalid formatter type: ${ type }` );
    }
  }
}


export const diff = < T extends TokenMeta = {} > ( original: string, modified: string, options?: DiffOptions< T > ) =>
  new Diff( original, modified, options );

export const factory = < T extends TokenMeta = {} > ( options?: DiffOptions< T > ) =>
  ( original: string, modified: string ) => diff( original, modified, options );
