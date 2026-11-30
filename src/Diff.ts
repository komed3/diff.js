import type { DiffOptions } from './types/diff';


export class Diff {
  private readonly options: Required< DiffOptions >;

  public constructor ( options: DiffOptions = {} ) {
    this.options = { ...{}, ...options };
  }

  public diff () {}
}
