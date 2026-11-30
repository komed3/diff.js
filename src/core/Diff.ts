import type { EngineOptions, Result } from '../types/engine';
import type { HeatmapData, HeatmapOptions } from '../types/heatmap';
import type { HunkData, HunkOptions } from '../types/hunk';
import type { TokenMeta } from '../types/tokenizer';
import { Analyzer } from './Analyzer';
import { Engine } from './Engine';
import { Format } from './Format';
import { Heatmap } from './Heatmap';
import { Hunk } from './Hunk';
import { Similarity } from './Similarity';


class Comparison< T extends TokenMeta = {} > {
  public readonly result: Result< T >;

  public constructor (
    public readonly original: string, public readonly modified: string,
    options?: EngineOptions< T >
  ) {
    this.result = new Engine< T >( options ).process( { original, modified } );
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

Object.setPrototypeOf( Comparison.prototype, Format.prototype );


export class Diff {
  public constructor () {}

  public diff < T extends TokenMeta = {} > (
    original: string, modified: string, options?: EngineOptions< T >
  ) : Comparison< T > & Format {
    return new Comparison( original, modified, options ) as Comparison< T > & Format;
  }
}


export function create () : Diff {
  return new Diff();
}


export function diff < T extends TokenMeta = {} > (
  original: string, modified: string, options?: EngineOptions< T >
) : Comparison< T > & Format {
  return new Diff().diff( original, modified, options );
}
