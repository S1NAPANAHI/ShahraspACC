import type { CreateDocumentInput, Document, UpdateDocumentInput } from '@/types/document';

const EMPTY = import.meta.env.VITE_MOCK_DATA === 'empty';
const NOW = () => new Date().toISOString();
let seq = 3000;
const nextId = (prefix: string) => `${prefix}-${++seq}`;

const clone = <T>(v: T): T => structuredClone(v);

const sample: Document = {
  id: 'mock-doc-1',
  title: 'قرارداد نمونه',
  description: 'یک مدارک نمونه برای نمایش',
  file_name: 'contract.txt',
  mime_type: 'text/plain',
  size_bytes: 2,
  data_url: 'data:text/plain;base64,aGk=',
  created_at: '2026-12-01T00:00:00Z',
  updated_at: '2026-12-01T00:00:00Z',
};

const db: { documents: Document[] } = {
  documents: EMPTY ? [] : [sample],
};

function inputOf<T>(args: Record<string, unknown> | undefined): T {
  const a = (args ?? {}) as Record<string, unknown>;
  return (a.input as T) ?? (a as unknown as T);
}

export async function handleMockDocumentCommand(
  cmd: string,
  args?: Record<string, unknown>
): Promise<unknown> {
  switch (cmd) {
    case 'list_documents':
      return clone(db.documents);

    case 'get_document':
      return clone(db.documents.find(d => d.id === (args?.id as string)) ?? null);

    case 'create_document': {
      const input = inputOf<CreateDocumentInput>(args);
      const document: Document = {
        id: nextId('mock-doc'),
        title: input.title,
        description: input.description ?? null,
        file_name: input.file_name,
        mime_type: input.mime_type,
        size_bytes: input.size_bytes,
        data_url: input.data_url,
        number: input.number,
        created_at: NOW(),
        updated_at: NOW(),
      };
      db.documents.push(document);
      return clone(document);
    }

    case 'update_document': {
      const input = inputOf<UpdateDocumentInput>(args);
      const index = db.documents.findIndex(d => d.id === input.id);
      if (index < 0) throw new Error(`Mock: document not found ${input.id}`);
      const current = db.documents[index];
      const updated: Document = {
        ...current,
        title: input.title ?? current.title,
        description: input.description !== undefined ? input.description : current.description,
        file_name: input.file_name ?? current.file_name,
        mime_type: input.mime_type ?? current.mime_type,
        size_bytes: input.size_bytes ?? current.size_bytes,
        data_url: input.data_url ?? current.data_url,
        updated_at: NOW(),
      };
      db.documents[index] = updated;
      return clone(updated);
    }

    case 'delete_document':
      db.documents = db.documents.filter(d => d.id !== (args?.id as string));
      return null;

    default:
      throw new Error(`Mock: unknown document command ${cmd}`);
  }
}
