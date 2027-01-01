import type { Cheque, CreateChequeInput, UpdateChequeInput } from '@/types/cheque';
import { FIXTURES } from './fixtures';

const EMPTY = import.meta.env.VITE_MOCK_DATA === 'empty';
const NOW = () => new Date().toISOString();
let seq = 3000;
const nextId = (prefix: string) => `${prefix}-${++seq}`;

const db: { cheques: Cheque[] } = {
  cheques: EMPTY ? [] : structuredClone(FIXTURES.cheques),
};

function inputOf<T>(args: Record<string, unknown> | undefined): T {
  const a = (args ?? {}) as Record<string, unknown>;
  return (a.input as T) ?? (a as unknown as T);
}

function byId(id: string): Cheque {
  const row = db.cheques.find(c => c.id === id);
  if (!row) throw new Error(`Mock: cheque not found ${id}`);
  return row;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

export async function handleMockChequeCommand(
  cmd: string,
  args?: Record<string, unknown>
): Promise<unknown> {
  switch (cmd) {
    case 'list_cheques':
      return clone(db.cheques);
    case 'get_cheque':
      return clone(db.cheques.find(c => c.id === args?.id) ?? null);
    case 'create_cheque': {
      const input = inputOf<CreateChequeInput>(args);
      const row: Cheque = {
        id: nextId('mock-cheque'),
        cheque_number: input.cheque_number,
        direction: input.direction,
        party: input.party,
        bank: input.bank,
        account_number: input.account_number,
        amount_minor: input.amount_minor,
        currency: input.currency,
        issue_date: input.issue_date,
        due_date: input.due_date,
        status: 'issued',
        description: input.description ?? null,
        created_at: NOW(),
        updated_at: NOW(),
      };
      db.cheques.push(row);
      return clone(row);
    }
    case 'update_cheque': {
      const input = inputOf<UpdateChequeInput>(args);
      const row = byId(input.id);
      Object.assign(row, input, { updated_at: NOW() });
      return clone(row);
    }
    case 'delete_cheque':
      db.cheques = db.cheques.filter(c => c.id !== args?.id);
      return undefined;
    default:
      throw new Error(`Mock: unhandled cheque command "${cmd}"`);
  }
}
