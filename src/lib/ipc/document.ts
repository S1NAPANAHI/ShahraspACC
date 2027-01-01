import { invoke } from './invoke';
import type { CreateDocumentInput, Document, UpdateDocumentInput } from '@/types/document';

/**
 * Document Tauri command wrappers.
 *
 * Contract (backend: commands/document.rs + domain/document.rs):
 *   list_documents            -> Document[]
 *   get_document { id }       -> Document | null
 *   create_document input     -> Document
 *   update_document input     -> Document
 *   delete_document { id }    -> void
 *
 * All calls go through Tauri `invoke` — no localStorage. Documents are stored
 * in SQLite as base64 data URLs (D-077).
 */

export async function listDocuments(): Promise<Document[]> {
  return invoke<Document[]>('list_documents');
}

export async function getDocument(id: string): Promise<Document | null> {
  return invoke<Document | null>('get_document', { id });
}

export async function createDocument(input: CreateDocumentInput): Promise<Document> {
  return invoke<Document>('create_document', input as unknown as Record<string, unknown>);
}

export async function updateDocument(input: UpdateDocumentInput): Promise<Document> {
  return invoke<Document>('update_document', input as unknown as Record<string, unknown>);
}

export async function deleteDocument(id: string): Promise<void> {
  return invoke<void>('delete_document', { id });
}
