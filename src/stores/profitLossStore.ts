import { create } from 'zustand';
import { getProfitLoss } from '@/lib/ipc/reports';
import type { ProfitLossRow } from '@/types';

interface ProfitLossState {
  rows: ProfitLossRow[];
  loading: boolean;
  error: string;
  load: (start: string | null, end: string | null) => Promise<void>;
}

export const useProfitLossStore = create<ProfitLossState>(set => ({
  rows: [],
  loading: false,
  error: '',
  load: async (start, end) => {
    set({ loading: true, error: '' });
    try {
      set({ rows: await getProfitLoss(start, end) });
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },
}));
