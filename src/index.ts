/**
 * diff.js
 *
 * Modular text comparison library for JavaScript and TypeScript.
 *
 * Provides algorithms and components for comparing, analyzing,
 * formatting and rendering text differences.
 *
 * @author Paul Köhler (komed3)
 * @license MIT
 * @version 1.0.0
 */


export type * from './types/algorithm';
export type * from './types/analyze';
export type * from './types/comparator';
export type * from './types/context';
export type * from './types/diff';
export type * from './types/engine';
export type * from './types/formatter';
export type * from './types/group';
export type * from './types/heatmap';
export type * from './types/hunk';
export type * from './types/line';
export type * from './types/magnitude';
export type * from './types/operation';
export type * from './types/renderer';
export type * from './types/similarity';
export type * from './types/tokenizer';


import { Analyzer } from './core/Analyzer';
import { COMPARATORS, createComparator } from './core/Comparator';
import { ALGORITHMS, Diff, diff, factory, PROZESSORS, TOKENIZERS } from './core/Diff';
import { Engine } from './core/Engine';
import { Heatmap } from './core/Heatmap';
import { Hunk } from './core/Hunk';
import { LineParser } from './core/LineParser';
import { Magnitude } from './core/Magnitude';
import { Output } from './core/Output';
import { Similarity } from './core/Similarity';

import { Histogram } from './algorithms/Histogram';
import { HuntSzymanski } from './algorithms/HuntSzymanski';
import { LCS } from './algorithms/LCS';
import { Myers } from './algorithms/Myers';
import { Patience } from './algorithms/Patience';

import { Compare } from './processors/Compare';
import { Defragment } from './processors/Defragment';
import { Normalize } from './processors/Normalize';

import { Character } from './tokenizers/Character';
import { Custom } from './tokenizers/Custom';
import { Word } from './tokenizers/Word';

import { ANSI } from './renderers/ANSI';
import { ASCII } from './renderers/ASCII';
import { HTML } from './renderers/HTML';


export {
  ALGORITHMS, Analyzer, ANSI, ASCII, Character, COMPARATORS, Compare,
  createComparator, Custom, Defragment, Diff, diff, Engine, factory,
  Heatmap, Histogram, HTML, Hunk, HuntSzymanski, LCS, LineParser,
  Magnitude, Myers, Normalize, Output, Patience, PROZESSORS, Similarity,
  TOKENIZERS, Word
};


export const diffJs = Object.assign( Diff, {
  ALGORITHMS, Analyzer, ANSI, ASCII, Character, COMPARATORS, Compare,
  createComparator, Custom, Defragment, diff, Engine, factory, Heatmap,
  Histogram, HTML, Hunk, HuntSzymanski, LCS, LineParser, Magnitude,
  Myers, Normalize, Output, Patience, PROZESSORS, Similarity,
  TOKENIZERS, Word
} );

export default diffJs;
