import { ANSI } from '../renderers/ANSI';
import { ASCII } from '../renderers/ASCII';
import { HTML } from '../renderers/HTML';
import type { FormatterData } from '../types/formatter';
import type { CustomRender, RenderOptions, RenderOutput, RenderType } from '../types/renderer';


export class Output< T extends FormatterData > {
  public constructor (
    public readonly data: T,
    private readonly options?: RenderOptions< string >
  ) {}

  public json () : string {
    return JSON.stringify( this.data );
  }

  public ansi ( options?: RenderOptions< string > ) : RenderOutput< string, T > {
    return new ANSI( { ...this.options, ...options } ).render( this.data );
  }

  public ascii ( options?: RenderOptions< string > ) : RenderOutput< string, T > {
    return new ASCII( { ...this.options, ...options } ).render( this.data );
  }

  public html ( options?: RenderOptions< string > ) : RenderOutput< string, T > {
    return new HTML( { ...this.options, ...options } ).render( this.data );
  }

  public render ( type: RenderType, options?: RenderOptions< string > ) : RenderOutput< string, T > {
    switch ( type ) {
      case 'ansi': return this.ansi( options );
      case 'ascii': return this.ascii( options );
      case 'html': return this.html( options );

      default: throw new TypeError( `Invalid render type: ${ type }` );
    }
  }

  public custom < O > ( cls: CustomRender < O >, options?: RenderOptions< O > ) : RenderOutput< O, T > {
    return new cls( options ).render( this.data );
  }
}
