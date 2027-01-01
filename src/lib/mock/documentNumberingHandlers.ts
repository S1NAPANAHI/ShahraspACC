import type { UpsertDocumentNumberingSequenceInput } from '@/lib/ipc/document_numbering';

/**
 * In-memory mock handlers for document numbering IPC commands (dev only).
 * Mirrors the real `upsert_document_numbering_sequence` /
 * `get_document_numbering_sequences` commands against an in-memory store.
 * Upsert is keyed by (document_type, period_key), mirroring the SQLite
 * `ON CONFLICT(document_type, period_key)` behavior.
 */

const NOW = () => new Date().toISOString();
let seq = 5000;
const nextId = (prefix: string) => `${prefix}-${++seq}`;

const clone = <T>(v: T): T => structuredClone(v);

interface DocumentNumberingSequenceRow {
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

const db: { sequences: DocumentNumberingSequenceRow[] } = {
  sequences: [],
};

function inputOf<T>(args: Record<string, unknown> | undefined): T {
  const a = (args ?? {}) as Record<string, unknown>;
  return (a.input as T) ?? (a as unknown as T);
}

function periodKey(date: string, policy: string): string {
  const d = new Date(date);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  if (policy === 'yearly') return `${y}`;
  if (policy === 'monthly') return `${y}-${m}`;
  return 'never';
}

function renderNumber(
  prefix: string,
  seq: number,
  digits: number,
  periodKey: string,
  pattern: string
): string {
  const parts = periodKey.split('-');
  const year = parts[0] ?? '';
  const month = parts[1] ?? '';
  const yy = year.slice(-2);
  let result = '';
  // process pattern char by char
  let i = 0;
  while (i < pattern.length) {
    if (pattern[i] === '{') {
      const end = pattern.indexOf('}', i);
      if (end === -1) {
        result += pattern.slice(i);
        break;
      }
      const token = pattern.slice(i + 1, end);
      if (token === 'seq' || token.startsWith('seq:')) {
        let d = digits;
        if (token.startsWith('seq:')) {
          const spec = token.slice(4);
          const m = spec.match(/0(\d+)d/);
          if (m) d = parseInt(m[1], 10);
        }
        result += String(seq).padStart(d, '0');
      } else if (token === 'yyyy') {
        result += year;
      } else if (token === 'yy') {
        result += yy;
      } else if (token === 'mm') {
        result += month;
      } else {
        result += '{' + token + '}';
      }
      i = end + 1;
    } else {
      result += pattern[i];
      i++;
    }
  }
  return prefix + result;
}

export async function handleMockDocumentNumberingCommand(
  cmd: string,
  args?: Record<string, unknown>
): Promise<unknown> {
  switch (cmd) {
    case 'upsert_document_numbering_sequence': {
      const input = inputOf<UpsertDocumentNumberingSequenceInput>(args);
      if (!input.document_type || !input.period_key || !input.pattern || !input.reset_policy) {
        throw new Error('Mock: document_type, period_key, pattern, and reset_policy are required');
      }
      const row: DocumentNumberingSequenceRow = {
        id: input.id ?? nextId('mock-seq'),
        document_type: input.document_type,
        period_key: input.period_key,
        pattern: input.pattern,
        last_value: input.last_value ?? 0,
        prefix: input.prefix ?? '',
        digits: input.digits ?? 5,
        reset_policy: input.reset_policy,
        is_active: input.is_active ?? true,
        manual_override_allowed: input.manual_override_allowed ?? false,
        created_at: NOW(),
        updated_at: NOW(),
      };
      const existing = db.sequences.findIndex(
        s => s.document_type === row.document_type && s.period_key === row.period_key
      );
      if (existing >= 0) {
        const kept = db.sequences[existing];
        db.sequences[existing] = {
          ...kept,
          ...row,
          id: kept.id,
          created_at: kept.created_at,
          updated_at: NOW(),
        };
        return clone(db.sequences[existing]);
      }
      db.sequences.push(row);
      return clone(row);
    }

    case 'get_document_numbering_sequences': {
      const raw =
        args?.document_type ?? (args?.input as Record<string, unknown> | undefined)?.document_type;
      const filter = typeof raw === 'string' ? raw : undefined;
      const rows = filter ? db.sequences.filter(s => s.document_type === filter) : db.sequences;
      return clone(rows);
    }

    case 'preview_document_number': {
      const rawType =
        args?.document_type ?? (args?.input as Record<string, unknown> | undefined)?.document_type;
      const documentType = typeof rawType === 'string' ? rawType : '';
      const rawDate =
        args?.document_date ?? (args?.input as Record<string, unknown> | undefined)?.document_date;
      const documentDate =
        typeof rawDate === 'string' ? rawDate : new Date().toISOString().slice(0, 10);
      const candidates = db.sequences.filter(sq => sq.document_type === documentType);
      let found: DocumentNumberingSequenceRow | undefined;
      for (const sq of candidates) {
        if (periodKey(documentDate, sq.reset_policy) === sq.period_key) {
          found = sq;
          break;
        }
      }
      if (!found)
        throw new Error(
          `Mock: no active numbering sequence configured for document type '${documentType}' and date ${documentDate}`
        );
      const next = found.last_value + 1;
      return renderNumber(found.prefix, next, found.digits, found.period_key, found.pattern);
    }

    default:
      throw new Error(`Mock: unknown document numbering command ${cmd}`);
  }
}
