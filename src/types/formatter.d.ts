import type { Result } from './engine';
import type { HunkData, HunkOptions } from './hunk';
import type {
  MagnitudeAbsolute, MagnitudeBoxes, MagnitudeBoxesOptions, MagnitudeOptions,
  MagnitudePercentage, MagnitudePercentageOptions, MagnitudeRelative
} from './magnitude';
import type { LineOperationType, OperationType, Range } from './operation';


export type FormatterType = 'inline' | 'sideBySide' | 'unified';
export type Granularity = 'line' | 'token';
export type FormatSide = 'inline' | 'original' | 'modified';

export interface FormatterOptions extends HunkOptions {
  granularity?: Granularity;
}

export interface FormatterData {
  readonly granularity: Granularity;
}

export interface SkipRange {
  readonly original: Range | null;
  readonly modified: Range | null;
}

export interface InlineToken {
  readonly type: OperationType;
  readonly value: string;
}

export interface InlineEnding {
  readonly original: string | null;
  readonly modified: string | null;
}

export interface InlineLine {
  readonly number: number;
  readonly type: LineOperationType;
  readonly tokens: readonly InlineToken[];
  readonly ending: InlineEnding;
}

export interface InlineData extends FormatterData {
  readonly lines: readonly ( InlineLine | SkipRange )[];
}

export interface SideBySideRow {
  readonly original: InlineLine | null;
  readonly modified: InlineLine | null;
}

export interface SideBySideData extends FormatterData {
  readonly rows: readonly ( SideBySideRow | SkipRange )[];
}

export interface UnifiedOptions extends FormatterOptions {
  magnitude?: {
    absolute?: MagnitudeOptions;
    relative?: MagnitudeOptions;
    percentage?: MagnitudePercentageOptions;
    boxes?: MagnitudeBoxesOptions;
  };
}

export interface UnifiedHunkMagnitude {
  absolute?: MagnitudeAbsolute;
  relative?: MagnitudeRelative;
  percentage?: MagnitudePercentage;
  boxes?: MagnitudeBoxes;
}

export interface UnifiedHunk extends Omit< HunkData, 'lines' > {
  readonly lines: readonly InlineLine[];
  readonly magnitude: UnifiedHunkMagnitude;
}

export interface UnifiedData extends FormatterData {
  readonly hunks: readonly UnifiedHunk[];
}

export interface Formatter< O extends FormatterData > {
  format ( result: Result ) : O;
}
