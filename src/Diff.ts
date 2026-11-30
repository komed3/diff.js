import type { DiffOptions, ResolvedDiffOptions } from './types/diff';


class Comparison {
  public constructor (
    public readonly original: string,
    public readonly modified: string,
    private readonly options: ResolvedDiffOptions
  ) {}
}


export class Diff {
  private options: ResolvedDiffOptions = {
    compare: { algorithm: 'myers' },
    format: {}, render: {}
  };

  private resolve ( options: DiffOptions ) : ResolvedDiffOptions {
    return {
      compare: { ...this.options.compare, ...options.compare },
      format: { ...this.options.format, ...options.format },
      render: { ...this.options.render, ...options.render }
    };
  }

  public constructor ( options: DiffOptions = {} ) {
    this.options = this.resolve( options );
  }

  public diff ( original: string, modified: string, options: DiffOptions = {} ) : Comparison {
    return new Comparison( original, modified, this.resolve( options ) );
  }
}


export function create ( options: DiffOptions = {} ) : Diff {
  return new Diff( options );
}


export function diff ( original: string, modified: string, options: DiffOptions = {} ) : Comparison {
  return create( options ).diff( original, modified );
}
