import { Inline } from '../formatters/Inline';
import { SideBySide } from '../formatters/SideBySide';
import { Unified } from '../formatters/Unified';
import type { DiffOptions, ResolvedDiffOptions } from '../types/diff';
import type { Result } from '../types/engine';
import type { FormatterOptions, FormatterType, InlineData, SideBySideData, UnifiedData, UnifiedOptions } from '../types/formatter';
import type { HeatmapData, HeatmapOptions } from '../types/heatmap';
import type { HunkData, HunkOptions } from '../types/hunk';
import type { TokenMeta } from '../types/tokenizer';
import { Analyzer } from './Analyzer';
import { Engine } from './Engine';
import { Heatmap } from './Heatmap';
import { Hunk } from './Hunk';
import { Output } from './Output';
import { Similarity } from './Similarity';


export class Diff< T extends TokenMeta = {} > {
  private readonly options: ResolvedDiffOptions< T >;

  public readonly original: string;
  public readonly modified: string;
  public readonly result: Result< T >;

  private resolve ( options: DiffOptions< T > = {} ) : ResolvedDiffOptions< T > {
    return {};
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

  public similarity () : Similarity {
    return new Similarity( this.result );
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
