import type { FormatterData } from './types/formatter';


class Output {
  public constructor ( private readonly data: FormatterData ) {}

  public json () : string {
    return JSON.stringify( this.data ) ?? '';
  }
}

class Comparison {}


export class Diff {}


export function create () {}


export function diff () {}
