import { Myers } from './algorithms/Myers';
import type { DiffOptions, ResolvedDiffOptions } from './types/diff';


class Comparison {
  public constructor (
    public readonly original: string,
    public readonly modified: string,
    private readonly options: ResolvedDiffOptions
  ) {}
}


export class Diff {
  private options: ResolvedDiffOptions = { compare: { algorithm: new Myers() } };

  public constructor ( options: DiffOptions = {} ) {}

  public diff ( original: string, modified: string, options: DiffOptions = {} ) : Comparison {
    return new Comparison( original, modified, {} as ResolvedDiffOptions );
  }
}


export function create ( options: DiffOptions = {} ) : Diff {
  return new Diff( options );
}


export function diff ( original: string, modified: string, options: DiffOptions = {} ) : Comparison {
  return create( options ).diff( original, modified );
}
