import type { EngineOptions } from './engine';
import type { TokenMeta } from './tokenizer';


export interface DiffOptions< T extends TokenMeta > {
  engine?: EngineOptions< T >;
}
