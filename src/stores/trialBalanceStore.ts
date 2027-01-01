import { create } from 'zustand';
import { getTrialBalance } from '@/lib/ipc/reports';
import type { TrialBalanceRow } from '@/types';

interface TrialBalanceState {
  rows: TrialBalanceRow[];
  loading: boolean;
  error: string;
  load: (start: string | null, end: string | null, baseCurrency: string | null) => Promise<void>;
}

export const useTrialBalanceStore = create<TrialBalanceState>(set => ({
  rows: [],
  loading: false,
  error: '',
  load: async (start, end, baseCurrency) => {
    set({ loading: true, error: '' });
    try {
      set({ rows: await getTrialBalance(start, end, baseCurrency) });
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },
}));
