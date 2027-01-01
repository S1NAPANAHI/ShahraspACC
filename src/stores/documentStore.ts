import { create } from 'zustand';
import type { CreateDocumentInput, Document, UpdateDocumentInput } from '@/types/document';
import {
  createDocument as createDocumentApi,
  deleteDocument as deleteDocumentApi,
  listDocuments as listDocumentsApi,
  updateDocument as updateDocumentApi,
} from '@/lib/ipc/document';

interface DocumentState {
  documents: Document[];
  loading: boolean;
  error: string;
  loadAll: () => Promise<void>;
  create: (input: CreateDocumentInput) => Promise<Document>;
  update: (input: UpdateDocumentInput) => Promise<Document>;
  remove: (id: string) => Promise<void>;
}

export const useDocumentStore = create<DocumentState>(set => ({
  documents: [],
  loading: false,
  error: '',

  loadAll: async () => {
    set({ loading: true, error: '' });
    try {
      set({ documents: await listDocumentsApi() });
    } catch (err) {
      set({ error: String(err) });
    } finally {
      set({ loading: false });
    }
  },

  create: async input => {
    set({ error: '' });
    try {
      const document = await createDocumentApi(input);
      set(state => ({ documents: [document, ...state.documents] }));
      return document;
    } catch (err) {
      throw err;
    }
  },

  update: async input => {
    set({ error: '' });
    try {
      const document = await updateDocumentApi(input);
      set(state => ({
        documents: state.documents.map(d => (d.id === document.id ? document : d)),
      }));
      return document;
    } catch (err) {
      throw err;
    }
  },

  remove: async id => {
    set({ error: '' });
    try {
      await deleteDocumentApi(id);
      set(state => ({ documents: state.documents.filter(d => d.id !== id) }));
    } catch (err) {
      throw err;
    }
  },
}));
