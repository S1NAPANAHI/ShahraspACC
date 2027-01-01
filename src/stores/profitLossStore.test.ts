import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useProfitLossStore } from './profitLossStore';
import * as profitLossIpc from '@/lib/ipc/reports';
import type { ProfitLossRow } from '@/types';

vi.mock('@/lib/ipc/reports', () => ({
  getProfitLoss: vi.fn(),
  getBalanceSheet: vi.fn(),
  getGeneralLedger: vi.fn(),
  getTrialBalance: vi.fn(),
  listJournalEntries: vi.fn(),
}));

const ipc = vi.mocked(profitLossIpc);

const row: ProfitLossRow = {
  account_id: 'a1',
  code: '4100',
  name: 'فروش',
  account_type: 'revenue',
  currency: 'EUR',
  minor_unit_exponent: 2,
  total_debit_minor: 0,
  total_credit_minor: 200,
  net_minor: 200,
};

beforeEach(() => {
  vi.clearAllMocks();
  useProfitLossStore.setState({ rows: [], loading: false, error: '' });
});

describe('useProfitLossStore', () => {
  it('load calls ipc with null for blank bounds and stores rows', async () => {
    ipc.getProfitLoss.mockResolvedValue([row]);
    await useProfitLossStore.getState().load(null, null);
    expect(ipc.getProfitLoss).toHaveBeenCalledWith(null, null);
    expect(useProfitLossStore.getState().rows).toEqual([row]);
    expect(useProfitLossStore.getState().loading).toBe(false);
    expect(useProfitLossStore.getState().error).toBe('');
  });

  it('load forwards start and end bounds', async () => {
    ipc.getProfitLoss.mockResolvedValue([row]);
    await useProfitLossStore.getState().load('2026-12-01', '2026-12-31');
    expect(ipc.getProfitLoss).toHaveBeenCalledWith('2026-12-01', '2026-12-31');
  });

  it('load sets error and stops loading on ipc failure', async () => {
    ipc.getProfitLoss.mockRejectedValue(new Error('down'));
    await useProfitLossStore.getState().load(null, null);
    expect(useProfitLossStore.getState().error).toBe('Error: down');
    expect(useProfitLossStore.getState().loading).toBe(false);
    expect(useProfitLossStore.getState().rows).toEqual([]);
  });
});
