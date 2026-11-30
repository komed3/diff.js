import { ANSI } from './renderers/ANSI';
import type { FormatterData } from './types/formatter';
import type { Renderers, RenderOptions, RenderOutput } from './types/renderer';


class Output< T extends FormatterData > {
  public constructor ( public readonly data: T ) {}

  public json () : string {
    return JSON.stringify( this.data );
  }

  public ansi ( options: RenderOptions< string > = {} ) : RenderOutput< string, T > {
    return new ANSI( options ).render( this.data );
  }

  public ascii ( options: RenderOptions< string > = {} ) : RenderOutput< string, T > {
    return new ANSI( options ).render( this.data );
  }

  public html ( options: RenderOptions< string > = {} ) : RenderOutput< string, T > {
    return new ANSI( options ).render( this.data );
  }

  public render ( type: Renderers, options: RenderOptions< string > = {} ) : RenderOutput< string, T > {
    switch ( type ) {
      case 'ansi': return this.ansi( options );
      case 'ascii': return this.ascii( options );
      case 'html': return this.html( options );

      default: throw new TypeError( `Invalid render type: ${ type }` );
    }
  }
}

class Comparison {}


export class Diff {}


export function create () {}


export function diff () {}
