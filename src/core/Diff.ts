import type { DiffOptions } from '../types/diff';
import type { Result } from '../types/engine';
import type { HeatmapData, HeatmapOptions } from '../types/heatmap';
import type { HunkData, HunkOptions } from '../types/hunk';
import type { TokenMeta } from '../types/tokenizer';
import { Analyzer } from './Analyzer';
import { Engine } from './Engine';
import { Heatmap } from './Heatmap';
import { Hunk } from './Hunk';
import { Similarity } from './Similarity';


export class Diff< T extends TokenMeta = {} > {
  private readonly options: DiffOptions< T >;

  public readonly original: string;
  public readonly modified: string;
  public readonly result: Result< T >;

  private resolve ( options: DiffOptions< T > = {} ) : DiffOptions< T > {
    return {};
  }

  public constructor ( original: string, modified: string, options?: DiffOptions< T > ) {
    this.original = original, this.modified = modified, this.options = this.resolve( options );
    this.result = new Engine< T >( this.options.engine ).process( { original, modified } );
  }

  public hunks ( options?: HunkOptions ) : HunkData< T >[] {
    return new Hunk( options ).create( this.result );
  }

  public analyze () : Analyzer {
    return new Analyzer( this.result );
  }

  public similarity () : Similarity {
    return new Similarity( this.result );
  }

  public heatmap ( options?: HeatmapOptions ) : HeatmapData {
    return new Heatmap( options ).create( this.result );
  }
}


export function diff < T extends TokenMeta = {} > ( original: string, modified: string, options?: DiffOptions< T > ) {
  return new Diff( original, modified, options );
}


export function factory < T extends TokenMeta = {} > ( options?: DiffOptions< T > ) {
  return ( original: string, modified: string ) => diff( original, modified, structuredClone( options ) );
}
