import type { Algorithm } from './algorithm';


export type DiffAlgorithm =
  | 'myers' | 'lcs' | 'huntSzymanski' | 'histogram' | 'patience'
  | Algorithm | ( new () => Algorithm );

export interface ResolvedDiffOptions {
  compare: {
    algorithm: DiffAlgorithm;
  };
  format: {};
  render: {};
}

export interface DiffOptions {
  compare?: {
    algorithm?: DiffAlgorithm;
  };
  format?: {};
  render?: {};
}
