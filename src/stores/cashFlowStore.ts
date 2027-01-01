import { create } from 'zustand';
import { getCashFlow } from '@/lib/ipc/reportsCashFlow';
import type { CashFlowRow } from '@/types';

interface CashFlowState {
  rows: CashFlowRow[];
  loading: boolean;
  error: string;
  load: (start: string | null, end: string | null) => Promise<void>;
}

export const useCashFlowState = create<CashFlowState>(set => ({
  rows: [],
  loading: false,
  error: '',
  load: async (start, end) => {
    set({ loading: true, error: '' });
    try {
      set({ rows: await getCashFlow(start, end) });
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },
}));
