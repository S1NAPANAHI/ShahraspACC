import { invokeStruct } from './invokeStruct';

/**
 * Document numbering Tauri command wrappers.
 *
 * Contract (backend: commands/document_numbering.rs + domain/document_numbering.rs):
 *   upsert_document_numbering_sequence input -> DocumentNumberingSequence
 *   get_document_numbering_sequences { document_type? } -> DocumentNumberingSequence[]
 *
 * All calls go through Tauri `invoke` — routed to the dev mock registry when
 * MOCK_ENABLED (see invoke.ts), otherwise the real Tauri command.
 */

export interface UpsertDocumentNumberingSequenceInput {
  id?: string;
  document_type: string;
  period_key: string;
  pattern: string;
  reset_policy: string;
  last_value?: number;
  prefix?: string;
  digits?: number;
  is_active?: boolean;
  manual_override_allowed?: boolean;
}

export interface DocumentNumberingSequence {
  id: string;
  document_type: string;
  period_key: string;
  pattern: string;
  last_value: number;
  prefix: string;
  digits: number;
  reset_policy: string;
  is_active: boolean;
  manual_override_allowed: boolean;
  created_at: string;
  updated_at: string;
}

export async function upsertDocumentNumberingSequence(
  input: UpsertDocumentNumberingSequenceInput
): Promise<DocumentNumberingSequence> {
  return invokeStruct<DocumentNumberingSequence>(
    'upsert_document_numbering_sequence',
    input
  );
}

export async function getDocumentNumberingSequences(
  documentType?: string
): Promise<DocumentNumberingSequence[]> {
  const input: Record<string, unknown> = {};
  if (documentType !== undefined) input.document_type = documentType;
  return invokeStruct<DocumentNumberingSequence[]>(
    'get_document_numbering_sequences',
    input
  );
}
export async function previewDocumentNumber(
  documentType: string,
  documentDate: string
): Promise<string> {
  return invokeStruct<string>('preview_document_number', {
    document_type: documentType,
    document_date: documentDate,
  });
}
