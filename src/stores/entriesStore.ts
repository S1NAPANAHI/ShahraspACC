import { create } from 'zustand';
import { postJournalDraft, postJournalDrafts } from '@/lib/ipc/entries';
import { listJournalEntries } from '@/lib/ipc/reports';
import type { JournalEntry } from '@/types';

interface EntriesState {
  entries: JournalEntry[];
  loading: boolean;
  error: string;
  load: () => Promise<void>;
  setError: (message: string) => void;
  postDraft: (input: { id: string; profile_id: string }) => Promise<void>;
  postDrafts: (input: { ids: string[]; profile_id: string }) => Promise<void>;
}

export const useEntriesStore = create<EntriesState>((set, get) => ({
  entries: [],
  loading: false,
  error: '',
  load: async () => {
    set({ loading: true, error: '' });
    try {
      set({ entries: await listJournalEntries() });
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },

  setError: message => set({ error: message }),

  postDraft: async input => {
    set({ loading: true, error: '' });
    try {
      await postJournalDraft(input);
      await get().load();
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },

  postDrafts: async input => {
    set({ loading: true, error: '' });
    try {
      await postJournalDrafts(input);
      await get().load();
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },
}));
