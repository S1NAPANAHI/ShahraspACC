import { describe, it, expect } from 'vitest';
import { handleMockDocumentNumberingCommand } from './documentNumberingHandlers';

const input = (pattern: string, lastValue = 0, digits = 6, prefix = 'DOC-', manual = true) => ({
  input: {
    document_type: 'document',
    period_key: 'never',
    pattern,
    reset_policy: 'never',
    last_value: lastValue,
    digits,
    prefix,
    manual_override_allowed: manual,
  },
});

describe('document numbering mock', () => {
  it('upserts by (document_type, period_key) without duplicating rows', async () => {
    const created = (await handleMockDocumentNumberingCommand(
      'upsert_document_numbering_sequence',
      input('DOC-{seq:06}', 0, 6, 'DOC-', true)
    )) as {
      id: string;
      pattern: string;
      last_value: number;
      digits: number;
      prefix: string;
      manual_override_allowed: boolean;
    };

    const updated = (await handleMockDocumentNumberingCommand(
      'upsert_document_numbering_sequence',
      input('DOC-{seq:06}', 7, 4, 'INV-', false)
    )) as {
      id: string;
      pattern: string;
      last_value: number;
      digits: number;
      prefix: string;
      manual_override_allowed: boolean;
    };

    expect(updated.id).toBe(created.id);
    expect(updated.last_value).toBe(7);
    expect(updated.digits).toBe(4);
    expect(updated.prefix).toBe('INV-');
    expect(updated.manual_override_allowed).toBe(false);

    const all = (await handleMockDocumentNumberingCommand('get_document_numbering_sequences', {
      document_type: 'document',
    })) as unknown[];
    expect(all).toHaveLength(1);
  });

  it('requires the four key fields', async () => {
    await expect(
      handleMockDocumentNumberingCommand('upsert_document_numbering_sequence', {
        input: { document_type: 'document' },
      })
    ).rejects.toThrow(/required/);
  });
});
describe('preview', () => {
  it('previews next number', async () => {
    await handleMockDocumentNumberingCommand('upsert_document_numbering_sequence', {
      input: {
        document_type: 'document',
        period_key: 'never',
        pattern: 'DOC-{seq:04d}',
        reset_policy: 'never',
        last_value: 3,
      },
    });
    const v = await handleMockDocumentNumberingCommand('preview_document_number', {
      document_type: 'document',
      document_date: '2026-12-26',
    });
    expect(v).toBe('DOC-0004');
  });
});
