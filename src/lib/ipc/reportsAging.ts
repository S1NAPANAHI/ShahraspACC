import { invoke } from './invoke';
import type { AgingRow } from '@/types';

export function getArApAging(as_of: string | null): Promise<AgingRow[]> {
  return invoke<AgingRow[]>('get_ar_ap_aging', { as_of });
}
