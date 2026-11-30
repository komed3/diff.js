import type { DiffOptions } from './types/diff';


class Comparison {}


export class Diff {
  private readonly options: Required< DiffOptions >;

  public constructor ( options: DiffOptions = {} ) {
    this.options = { ...{}, ...options };
  }

  public diff ( original: string, modified: string ) : Comparison {
    return new Comparison();
  }
}


export function create ( options: DiffOptions = {} ) : Diff {
  return new Diff( options );
}


export function diff ( original: string, modified: string, options: DiffOptions = {} ) : Comparison {
  return create( options ).diff( original, modified );
}
