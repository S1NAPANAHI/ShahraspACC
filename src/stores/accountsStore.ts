import { create } from 'zustand';
import {
  listAccounts,
  deleteAccount,
  createAccount,
  updateAccount,
  getAccount,
} from '@/lib/ipc/accounts';
import type { Account, CreateAccountInput, UpdateAccountInput } from '@/types/account';

interface AccountsState {
  accounts: Account[];
  loading: boolean;
  error: string;
  load: () => Promise<void>;
  getOne: (id: string) => Promise<Account | null>;
  del: (id: string) => Promise<void>;
  create: (input: CreateAccountInput) => Promise<Account>;
  update: (input: UpdateAccountInput) => Promise<void>;
}

export const useAccountsStore = create<AccountsState>(set => ({
  accounts: [],
  loading: false,
  error: '',
  load: async () => {
    set({ loading: true, error: '' });
    try {
      set({ accounts: await listAccounts() });
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },
  getOne: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      const account = await getAccount(id);
      set(state => ({
        accounts:
          account && !state.accounts.some(a => a.id === id)
            ? [...state.accounts, account]
            : state.accounts,
        loading: false,
      }));
      return account;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },
  del: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      await deleteAccount(id);
      set(state => ({ accounts: state.accounts.filter(a => a.id !== id) }));
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },
  create: async (input: CreateAccountInput) => {
    set({ loading: true, error: '' });
    try {
      const account = await createAccount(input);
      set(state => ({ accounts: [...state.accounts, account] }));
      return account;
    } catch (err) {
      set({ error: String(err) });
      throw err;
    } finally {
      set({ loading: false });
    }
  },
  update: async (input: UpdateAccountInput) => {
    set({ loading: true, error: '' });
    try {
      const updated = await updateAccount(input);
      set(state => ({
        accounts: state.accounts.map(a => (a.id === updated.id ? updated : a)),
      }));
    } catch (err) {
      set({ error: String(err) });
      throw err;
    } finally {
      set({ loading: false });
    }
  },
}));
