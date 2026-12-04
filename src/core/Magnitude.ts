import type { MetricStats } from '../types/analyze';
import type { HunkData } from '../types/hunk';
import type {
  MagnitudeAbsolute, MagnitudeBoxes, MagnitudeBoxesOptions, MagnitudeOptions,
  MagnitudePercentage, MagnitudePercentageOptions, MagnitudeRelative, MagnitudeValue
} from '../types/magnitude';
import type { Token } from '../types/tokenizer';
import { assertOption } from '../utils/assert';


const bases = [ 'original', 'modified', 'combined', 'maximum' ];


export class Magnitude {
  private readonly stats: MetricStats;

  private value ( { metric = 'changed', base = 'original' }: MagnitudeOptions = {} ) : MagnitudeValue {
    assertOption( Object.hasOwn( this.stats, metric ), 'magnitude metric' );
    assertOption( typeof base === 'number' ? Number.isFinite( base ) && base >= 0 : bases.includes( base ), 'magnitude base' );

    const { original, modified } = this.stats;
    return { value: this.stats[ metric ], baseValue: typeof base === 'number' ? base : base === 'original' ?
      original : base === 'modified' ? modified : base === 'combined' ? original + modified : Math.max( original, modified )
    };
  }

  private length ( tokens: Token[], start: number, count: number ) : number {
    return tokens.slice( start, start + count ).reduce( ( sum, { value: { length } } ) => sum + length, 0 );
  }

  public constructor ( hunk: HunkData | null ) {
    const stats = { original: 0, modified: 0, equal: 0, inserted: 0, deleted: 0, changed: 0 };

    for ( const { original, modified, operation: { type }, edit } of hunk?.lines ?? [] ) {
      const ol = original?.value.length ?? 0, ml = modified?.value.length ?? 0;
      stats.original += ol, stats.modified += ml;

      if ( type === 'equal' ) stats.equal += Math.min( ol, ml );
      else if ( type === 'insert' ) stats.inserted += ml;
      else if ( type === 'delete' ) stats.deleted += ol;
      else {
        let old = 0, neu = 0;

        const finish = () => {
          const n = Math.min( old, neu );
          stats.changed += n, stats.deleted += old - n, stats.inserted += neu - n;
          old = neu = 0;
        };

        if ( edit ) {
          const { original: oe, modified: me, operations } = edit;

          for ( const { type: t, original: o, modified: m } of operations ) if ( t === 'equal' ) {
            finish(), stats.equal += Math.min( this.length( oe, o.start, o.length ), this.length( me, m.start, m.length ) );
          } else old += this.length( oe, o.start, o.length ), neu += this.length( me, m.start, m.length );
        } else old = ol, neu = ml;

        finish();
      }
    }

    const { original, modified, equal, inserted, deleted, changed } = stats;
    const delta = modified - original, size = original + modified;

    this.stats = { ...stats, delta,
      changeRate: size ? ( inserted + deleted + changed * 2 ) / size : 0,
      insertionRate: modified ? inserted / modified : 0,
      deletionRate: original ? deleted / original : 0,
      retentionRate: original ? equal / original : 0,
      growthRate: original ? delta / original : null,
      sizeRatio: original ? modified / original : null
    };
  }

  public absolute ( options: MagnitudeOptions = {} ) : MagnitudeAbsolute {
    const { value, baseValue } = this.value( options );
    return { value, baseValue, magnitude: value === null ? null : Math.abs( value ) };
  }

  public relative ( options: MagnitudeOptions = {} ) : MagnitudeRelative {
    const { value, baseValue } = this.value( options );
    return { value, baseValue, ratio: value === null || ! baseValue ? null : value / baseValue };
  }

  public percentage ( { precision = 1, ...options }: MagnitudePercentageOptions = {} ) : MagnitudePercentage {
    assertOption( Number.isSafeInteger( precision ) && precision >= 0 && precision <= 100, 'magnitude precision' );

    const { value, baseValue } = this.value( options ), f = 10 ** precision;
    return { value, baseValue, percentage: value === null || ! baseValue ? null : Math.round( value / baseValue * 100 * f ) / f };
  }

  public boxes ( { total = 5, change = false, ...options }: MagnitudeBoxesOptions = {} ) : MagnitudeBoxes {
    assertOption( Number.isSafeInteger( total ) && total >= 1, 'magnitude box count' );

    const { value, baseValue } = this.value( options );
    const { original, modified, inserted: ins, deleted: del, changed: c } = this.stats;
    const amounts = [ ins + ( change ? 0 : c ), del + ( change ? 0 : c ), change ? c : 0 ];
    const sum = ins + del + ( change ? c : c * 2 );
    const minimum = [ Number( amounts[ 0 ] > 0 ), Number( amounts[ 1 ] > 0 ), 0 ];

    const filled = sum && original + modified ? Math.min( total, Math.max(
      minimum[ 0 ] + minimum[ 1 ] + Number( amounts[ 0 ] !== amounts[ 1 ] && minimum[ 0 ] && minimum[ 1 ] ),
      Math.ceil( sum / ( original + modified ) * total )
    ) ) : 0;

    const raw = amounts.map(
      ( n, i ) => minimum[ i ] + ( sum ? n / sum * ( filled - minimum[ 0 ] - minimum[ 1 ] ) : 0 )
    ), seg = raw.map( Math.floor );

    while ( seg[ 0 ] + seg[ 1 ] + seg[ 2 ] < filled ) {
      const i = raw.reduce( ( best, n, i ) => n - seg[ i ] > raw[ best ] - seg[ best ] ? i : best, 0 );
      seg[ i ]++, raw[ i ] = seg[ i ];
    }

    return { value, baseValue, insert: ins + c, delete: del + c, total, segments: [
      seg[ 0 ], seg[ 1 ], seg[ 2 ], total - seg[ 0 ] - seg[ 1 ] - seg[ 2 ]
    ] };
  }
}
