import type { DiffOptions } from './types/diff';


class Comparison {}


export class Diff {
  public diff () {
    return new Comparison();
  }
}


export function create ( options: DiffOptions = {} ) : Diff {
  return new Diff();
}


export function diff ( original: string, modified: string, options: DiffOptions = {} ) : Comparison {
  return create( options ).diff();
}
