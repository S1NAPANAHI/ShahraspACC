import { create } from 'zustand';
import { getBalanceSheet } from '@/lib/ipc/reports';
import type { BalanceSheetRow } from '@/types';

interface BalanceSheetState {
  rows: BalanceSheetRow[];
  loading: boolean;
  error: string;
  load: (as_of: string | null) => Promise<void>;
}

export const useBalanceSheetStore = create<BalanceSheetState>(set => ({
  rows: [],
  loading: false,
  error: '',
  load: async as_of => {
    set({ loading: true, error: '' });
    try {
      set({ rows: await getBalanceSheet(as_of) });
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },
}));
