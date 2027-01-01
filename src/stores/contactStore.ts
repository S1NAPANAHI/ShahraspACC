import { create } from 'zustand';

import type { Contact, CreateContactInput, UpdateContactInput } from '@/types';
import {
  listContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
} from '@/lib/ipc/contact';

interface ContactState {
  contacts: Contact[];
  currentContact: Contact | null;
  loading: boolean;
  error: string;
  search: string;
  filterType: string;
  loadAll: () => Promise<void>;
  loadOne: (id: string) => Promise<void>;
  create: (input: CreateContactInput) => Promise<Contact>;
  update: (input: UpdateContactInput) => Promise<void>;
  delete: (id: string) => Promise<void>;
  setCurrent: (contact: Contact | null) => void;
  setSearch: (q: string) => void;
  setFilterType: (t: string) => void;
}

export const useContactStore = create<ContactState>(set => ({
  contacts: [],
  currentContact: null,
  loading: false,
  error: '',
  search: '',
  filterType: 'all',

  loadAll: async () => {
    set({ loading: true, error: '' });
    try {
      const contacts = await listContacts();
      set({ contacts, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  loadOne: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      const contact = await getContact(id);
      set({ currentContact: contact, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  create: async input => {
    set({ loading: true, error: '' });
    try {
      const contact = await createContact(input);
      set(state => ({ contacts: [contact, ...state.contacts], loading: false }));
      return contact;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  update: async input => {
    set({ loading: true, error: '' });
    try {
      const updated = await updateContact(input);
      set(state => ({
        contacts: state.contacts.map(c => (c.id === updated.id ? updated : c)),
        currentContact: updated,
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  delete: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      await deleteContact(id);
      set(state => ({
        contacts: state.contacts.filter(c => c.id !== id),
        currentContact: state.currentContact?.id === id ? null : state.currentContact,
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  setCurrent: (contact: Contact | null) => set({ currentContact: contact }),
  setSearch: (q: string) => set({ search: q }),
  setFilterType: (t: string) => set({ filterType: t }),
}));
