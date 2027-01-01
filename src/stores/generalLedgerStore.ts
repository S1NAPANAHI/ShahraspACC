import { create } from 'zustand';
import { getGeneralLedger } from '@/lib/ipc/reports';
import type { GeneralLedgerRow } from '@/types';

interface GeneralLedgerState {
  rows: GeneralLedgerRow[];
  loading: boolean;
  error: string;
  load: (account_id: string | null, start: string | null, end: string | null) => Promise<void>;
}

export const useGeneralLedgerStore = create<GeneralLedgerState>(set => ({
  rows: [],
  loading: false,
  error: '',
  load: async (account_id, start, end) => {
    set({ loading: true, error: '' });
    try {
      set({ rows: await getGeneralLedger(account_id, start, end) });
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },
}));
