import { create } from 'zustand';
import type {
  FiscalPeriod,
  OpenFiscalPeriodInput,
  CloseFiscalPeriodInput,
  ReopenFiscalPeriodInput,
  GetFiscalPeriodsInput,
  GetCurrentFiscalPeriodInput,
} from '@/types/fiscalPeriod';
import {
  getFiscalPeriods,
  getCurrentFiscalPeriod,
  openFiscalPeriod,
  closeFiscalPeriod,
  reopenFiscalPeriod,
} from '@/lib/ipc/fiscalPeriod';

interface FiscalPeriodState {
  periods: FiscalPeriod[];
  current: FiscalPeriod | null;
  loading: boolean;
  error: string;
  loadAll: (input: GetFiscalPeriodsInput) => Promise<void>;
  loadCurrent: (input: GetCurrentFiscalPeriodInput) => Promise<void>;
  open: (input: OpenFiscalPeriodInput) => Promise<FiscalPeriod>;
  close: (input: CloseFiscalPeriodInput) => Promise<FiscalPeriod>;
  reopen: (input: ReopenFiscalPeriodInput) => Promise<FiscalPeriod>;
  setError: (message: string) => void;
  clearError: () => void;
}

export const useFiscalPeriodStore = create<FiscalPeriodState>(set => ({
  periods: [],
  current: null,
  loading: false,
  error: '',

  loadAll: async input => {
    set({ loading: true, error: '' });
    try {
      const periods = await getFiscalPeriods(input);
      set({ periods, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  loadCurrent: async input => {
    set({ loading: true, error: '' });
    try {
      const current = await getCurrentFiscalPeriod(input);
      set({ current: current ?? null, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  open: async input => {
    set({ loading: true, error: '' });
    try {
      const period = await openFiscalPeriod(input);
      set(state => ({ periods: [...state.periods, period], current: period, loading: false }));
      return period;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  close: async input => {
    set({ loading: true, error: '' });
    try {
      const next = await closeFiscalPeriod(input);
      set(state => ({
        periods: state.periods
          .map(p => (p.is_current ? { ...p, status: 'closed' as const, is_current: false } : p))
          .concat(state.periods.some(p => p.id === next.id) ? [] : [next]),
        current: next,
        loading: false,
      }));
      return next;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  reopen: async input => {
    set({ loading: true, error: '' });
    try {
      const period = await reopenFiscalPeriod(input);
      set(state => ({
        periods: state.periods.map(p => (p.id === period.id ? period : p)),
        current: period.is_current ? period : state.current,
        loading: false,
      }));
      return period;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  setError: message => set({ error: message }),

  clearError: () => set({ error: '' }),
}));
