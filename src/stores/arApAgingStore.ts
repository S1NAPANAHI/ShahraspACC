import { create } from 'zustand';
import { getArApAging } from '@/lib/ipc/reportsAging';
import type { AgingRow } from '@/types';

interface ArApAgingState {
  rows: AgingRow[];
  loading: boolean;
  error: string;
  load: (as_of: string | null) => Promise<void>;
}

export const useArApAgingStore = create<ArApAgingState>(set => ({
  rows: [],
  loading: false,
  error: '',
  load: async as_of => {
    set({ loading: true, error: '' });
    try {
      set({ rows: await getArApAging(as_of) });
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },
}));
