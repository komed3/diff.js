import { Hunk } from '../core/Hunk';
import type { LineScript, Result } from '../types/engine';
import type { FormatSide, FormatterOptions, Granularity, InlineEnding, InlineLine, InlineToken, SkipRange } from '../types/formatter';
import type { HunkContext, HunkData } from '../types/hunk';
import { assertOption } from '../utils/assert';


export class Base {
  protected readonly granularity: Granularity;
  private readonly hunk: Hunk;
  private readonly context: HunkContext;

  protected getHunks ( result: Result ) : HunkData[] {
    return this.hunk.create( result );
  }

  protected getLines ( result: Result ) : LineScript[] {
    return this.context === 'all' ? result.script : this.getHunks( result ).flatMap( ( { lines } ) => lines );
  }

  protected getEnding ( { original, modified }: LineScript ) : InlineEnding {
    return { original: original?.ending ?? null, modified: modified?.ending ?? null };
  }

  protected append ( tokens: InlineToken[], type: InlineToken[ 'type' ], value: string ) : void {
    if ( ! value ) return;

    const last = tokens[ tokens.length - 1 ];
    if ( last?.type === type ) tokens[ tokens.length - 1 ] = { type, value: last.value + value };
    else tokens.push( { type, value } );
  }

  protected formatLine ( { original, modified, operation: { type }, edit }: LineScript, side: FormatSide = 'inline' ) : InlineToken[] {
    const tokens: InlineToken[] = [];

    if ( type === 'change' && this.granularity === 'token' && edit ) {
      for ( const { type: t, original: o, modified: m } of edit.operations ) {
        if ( side === 'original' && t === 'insert' || side === 'modified' && t === 'delete' ) continue;

        const source = t === 'insert' || t === 'equal' && side === 'modified' ? 'modified' : 'original';
        const { start, length } = source === 'modified' ? m : o;
        this.append( tokens, t, edit[ source ].slice( start, start + length ).map( token => token.value ).join( '' ) );
      }
    } else if ( type === 'change' ) {
      if ( side !== 'modified' ) this.append( tokens, 'delete', original!.value );
      if ( side !== 'original' ) this.append( tokens, 'insert', modified!.value );
    } else {
      const source = side === 'original' ? original : side === 'modified' ? modified : original ?? modified;
      if ( source ) this.append( tokens, type, source.value );
    }

    return tokens;
  }

  public constructor ( { context = 3, granularity = 'line' }: FormatterOptions = {} ) {
    assertOption( granularity === 'line' || granularity === 'token', 'formatter granularity' );
    this.hunk = new Hunk( { context } ), this.context = context, this.granularity = granularity;
  }
}
