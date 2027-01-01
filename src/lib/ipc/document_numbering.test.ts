import { describe, it, expect, beforeEach } from 'vitest';
import { vi } from 'vitest';

const { invokeMock } = vi.hoisted(() => ({ invokeMock: vi.fn() }));
vi.mock('./invoke', () => ({ invoke: invokeMock }));

import {
  upsertDocumentNumberingSequence,
  getDocumentNumberingSequences,
  previewDocumentNumber,
} from './document_numbering';

describe('document numbering IPC', () => {
  beforeEach(() => invokeMock.mockReset());

  it('wraps the upsert input under the input key', async () => {
    invokeMock.mockResolvedValue({ id: 's1' });
    const input = {
      document_type: 'document',
      period_key: 'never',
      pattern: 'DOC-{seq:06}',
      reset_policy: 'never',
    };
    const result = await upsertDocumentNumberingSequence(input);
    expect(invokeMock).toHaveBeenCalledWith('upsert_document_numbering_sequence', { input });
    expect(result).toEqual({ id: 's1' });
  });

  it('filters get by document_type and omits it when undefined', async () => {
    invokeMock.mockResolvedValue([]);
    await getDocumentNumberingSequences('document');
    expect(invokeMock).toHaveBeenCalledWith('get_document_numbering_sequences', {
      input: { document_type: 'document' },
    });

    invokeMock.mockClear();
    await getDocumentNumberingSequences();
    expect(invokeMock).toHaveBeenCalledWith('get_document_numbering_sequences', {
      input: {},
    });
  });

  it('previews with document_type and document_date under input', async () => {
    invokeMock.mockResolvedValue('DOC-0001');
    const result = await previewDocumentNumber('document', '2026-12-26');
    expect(invokeMock).toHaveBeenCalledWith('preview_document_number', {
      input: { document_type: 'document', document_date: '2026-12-26' },
    });
    expect(result).toBe('DOC-0001');
  });
});
