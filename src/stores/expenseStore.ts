import { create } from 'zustand';
import type {
  Expense,
  CreateExpenseInput,
  UpdateExpenseInput,
  ExpenseCategory,
} from '@/types/expense';
import {
  listExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  attachReceipt,
  type ReceiptAttachResult,
} from '@/lib/ipc/expense';

interface ExpenseState {
  expenses: Expense[];
  current: Expense | null;
  loading: boolean;
  error: string;
  loadAll: () => Promise<void>;
  loadOne: (id: string) => Promise<void>;
  create: (input: CreateExpenseInput) => Promise<Expense>;
  update: (input: UpdateExpenseInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
  attachReceipt: (
    id: string,
    fileName: string,
    mimeType: string,
    dataUrl: string
  ) => Promise<ReceiptAttachResult>;
  setCurrent: (expense: Expense | null) => void;
  setError: (message: string) => void;
  clearError: () => void;
}

export const DEFAULT_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { value: 'office', label: 'لوازم دفاتر' },
  { value: 'rent', label: 'اجاره' },
  { value: 'utilities', label: 'آب، برق، گاز' },
  { value: 'transport', label: 'نقلیه و حمل و نقل' },
  { value: 'marketing', label: 'تبلیغات' },
  { value: 'other', label: 'سایر' },
];

export const useExpenseStore = create<ExpenseState>(set => ({
  expenses: [],
  current: null,
  loading: false,
  error: '',

  loadAll: async () => {
    set({ loading: true, error: '' });
    try {
      const expenses = await listExpenses();
      set({ expenses, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  loadOne: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      const expense = await getExpense(id);
      set({ current: expense ?? null, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  create: async input => {
    set({ loading: true, error: '' });
    try {
      const expense = await createExpense(input);
      set(state => ({ expenses: [...state.expenses, expense], current: expense, loading: false }));
      return expense;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  update: async input => {
    set({ loading: true, error: '' });
    try {
      const expense = await updateExpense(input);
      set(state => ({
        expenses: state.expenses.map(e => (e.id === expense.id ? expense : e)),
        current: state.current?.id === expense.id ? expense : state.current,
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
      await deleteExpense(id);
      set(state => ({
        expenses: state.expenses.filter(e => e.id !== id),
        current: state.current?.id === id ? null : state.current,
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  attachReceipt: async (id, fileName, mimeType, dataUrl) => {
    set({ loading: true, error: '' });
    try {
      const result = await attachReceipt({ expenseId: id, fileName, mimeType, dataUrl });
      set(state => ({
        expenses: state.expenses.map(e =>
          e.id === id ? { ...e, receipt_url: result.url, receipt_file_name: result.file_name } : e
        ),
        loading: false,
      }));
      return result;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  setCurrent: expense => set({ current: expense }),

  setError: message => set({ error: message }),

  clearError: () => set({ error: '' }),
}));
