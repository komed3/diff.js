import type { Result } from '../types/engine';
import type { TokenMeta } from '../types/tokenizer';
import { Engine } from './Engine';


class Comparison< T extends TokenMeta > {
  public readonly result: Result< T >;

  public constructor ( public readonly original: string, public readonly modified: string ) {
    this.result = new Engine< T >().process( { original, modified } );
  }
}


export class Diff {}


export function create () {}

export function diff () {}
