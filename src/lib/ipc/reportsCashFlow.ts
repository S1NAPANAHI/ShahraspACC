import { invoke } from './invoke';
import type { CashFlowRow } from '@/types';

export function getCashFlow(start: string | null, end: string | null): Promise<CashFlowRow[]> {
  return invoke<CashFlowRow[]>('get_cash_flow', { start, end });
}
