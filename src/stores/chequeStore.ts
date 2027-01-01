import { create } from 'zustand';
import type { Cheque, CreateChequeInput, UpdateChequeInput } from '@/types/cheque';
import { listCheques, getCheque, createCheque, updateCheque, deleteCheque } from '@/lib/ipc/cheque';

interface ChequeState {
  cheques: Cheque[];
  current: Cheque | null;
  loading: boolean;
  error: string;
  loadAll: () => Promise<void>;
  loadOne: (id: string) => Promise<void>;
  create: (input: CreateChequeInput) => Promise<Cheque>;
  update: (input: UpdateChequeInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
  setCurrent: (cheque: Cheque | null) => void;
  setError: (message: string) => void;
  clearError: () => void;
}

export const useChequeStore = create<ChequeState>(set => ({
  cheques: [],
  current: null,
  loading: false,
  error: '',

  loadAll: async () => {
    set({ loading: true, error: '' });
    try {
      const cheques = await listCheques();
      set({ cheques, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  loadOne: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      const cheque = await getCheque(id);
      set({ current: cheque ?? null, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  create: async input => {
    set({ loading: true, error: '' });
    try {
      const cheque = await createCheque(input);
      set(state => ({ cheques: [...state.cheques, cheque], current: cheque, loading: false }));
      return cheque;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  update: async input => {
    set({ loading: true, error: '' });
    try {
      const cheque = await updateCheque(input);
      set(state => ({
        cheques: state.cheques.map(c => (c.id === cheque.id ? cheque : c)),
        current: state.current?.id === cheque.id ? cheque : state.current,
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  remove: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      await deleteCheque(id);
      set(state => ({
        cheques: state.cheques.filter(c => c.id !== id),
        current: state.current?.id === id ? null : state.current,
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  setCurrent: cheque => set({ current: cheque }),
  setError: message => set({ error: message }),
  clearError: () => set({ error: '' }),
}));
