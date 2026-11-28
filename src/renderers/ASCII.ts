import type { FormatterData } from '../types/formatter';
import { Base } from './Base';


export class ASCII extends Base {
  public constructor ( {}: object ) {
    super();
  }

  public render < T extends FormatterData > ( input: T ) {}
}
