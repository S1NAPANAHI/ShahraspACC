import type { FiscalPeriod } from '@/types/fiscalPeriod';
import { FIXTURES } from './fixtures';

const EMPTY = import.meta.env.VITE_MOCK_DATA === 'empty';
const NOW = () => new Date().toISOString();
let seq = 5000;
const nextId = (prefix: string) => `${prefix}-${++seq}`;

function clone<T>(v: T): T {
  return structuredClone(v);
}

const db: { periods: FiscalPeriod[] } = {
  periods: EMPTY ? [] : structuredClone(FIXTURES.fiscalPeriods ?? []),
};

function inputOf<T>(args: Record<string, unknown> | undefined): T {
  const a = (args ?? {}) as Record<string, unknown>;
  return (a.input as T) ?? (a as unknown as T);
}

export async function handleMockFiscalPeriodCommand(
  cmd: string,
  args?: Record<string, unknown>
): Promise<unknown> {
  switch (cmd) {
    case 'get_fiscal_periods': {
      const i = inputOf<{ profile_id: string }>(args);
      return clone(db.periods.filter(p => p.profile_id === i.profile_id));
    }
    case 'get_current_fiscal_period': {
      const i = inputOf<{ profile_id: string }>(args);
      return clone(db.periods.find(p => p.profile_id === i.profile_id && p.is_current) ?? null);
    }
    case 'open_fiscal_period': {
      const i = inputOf<{ profile_id: string; start_date: string; end_date: string }>(args);
      const row: FiscalPeriod = {
        id: nextId('mock-period'),
        start_date: i.start_date,
        end_date: i.end_date,
        status: 'open',
        is_current: true,
        profile_id: i.profile_id,
        closed_at: null,
        closed_reason: null,
        created_at: NOW(),
        updated_at: NOW(),
      };
      db.periods.push(row);
      return clone(row);
    }
    case 'close_fiscal_period': {
      const i = inputOf<{ profile_id: string; reason: string }>(args);
      const current = db.periods.find(p => p.profile_id === i.profile_id && p.is_current);
      if (current) {
        current.status = 'closed';
        current.is_current = false;
        current.closed_at = NOW();
        current.closed_reason = i.reason;
        current.updated_at = NOW();
      }
      const next: FiscalPeriod = {
        id: nextId('mock-period'),
        start_date: current
          ? new Date(new Date(current.end_date).getTime() + 86400000).toISOString().slice(0, 10)
          : '2027-01-01',
        end_date: '2027-12-31',
        status: 'open',
        is_current: true,
        profile_id: i.profile_id,
        closed_at: null,
        closed_reason: null,
        created_at: NOW(),
        updated_at: NOW(),
      };
      db.periods.push(next);
      return clone(next);
    }
    case 'reopen_fiscal_period': {
      const i = inputOf<{ period_id: string }>(args);
      const row = db.periods.find(p => p.id === i.period_id);
      if (!row) throw new Error(`Mock: period not found ${i.period_id}`);
      if (row.status !== 'closed')
        throw new Error(`Mock: cannot reopen period in status ${row.status}`);
      row.status = 'open';
      row.closed_at = null;
      row.closed_reason = null;
      row.updated_at = NOW();
      return clone(row);
    }
    case 'is_date_in_open_period': {
      const i = inputOf<{ profile_id: string; date: string }>(args);
      const open = db.periods.find(
        p =>
          p.profile_id === i.profile_id &&
          p.status === 'open' &&
          p.start_date <= i.date &&
          p.end_date >= i.date
      );
      return !!open;
    }
    default:
      throw new Error(`Mock: unhandled fiscal period command "${cmd}"`);
  }
}
