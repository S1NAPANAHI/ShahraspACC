import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useGeneralLedgerStore } from './generalLedgerStore';
import * as generalLedgerIpc from '@/lib/ipc/reports';
import type { GeneralLedgerRow } from '@/types';

vi.mock('@/lib/ipc/reports', () => ({
  getProfitLoss: vi.fn(),
  getBalanceSheet: vi.fn(),
  getGeneralLedger: vi.fn(),
  getTrialBalance: vi.fn(),
  listJournalEntries: vi.fn(),
}));

const ipc = vi.mocked(generalLedgerIpc);

const row: GeneralLedgerRow = {
  entry_id: 'e1',
  date: '2026-12-01',
  description: 'بدهی',
  account_id: 'a1',
  account_code: '1100',
  debit_minor: 1000,
  credit_minor: 0,
  running_balance_minor: 1000,
};

beforeEach(() => {
  vi.clearAllMocks();
  useGeneralLedgerStore.setState({ rows: [], loading: false, error: '' });
});

describe('useGeneralLedgerStore', () => {
  it('load calls ipc with null filters for blank and stores rows', async () => {
    ipc.getGeneralLedger.mockResolvedValue([row]);
    await useGeneralLedgerStore.getState().load(null, null, null);
    expect(ipc.getGeneralLedger).toHaveBeenCalledWith(null, null, null);
    expect(useGeneralLedgerStore.getState().rows).toEqual([row]);
    expect(useGeneralLedgerStore.getState().loading).toBe(false);
    expect(useGeneralLedgerStore.getState().error).toBe('');
  });

  it('load forwards account and date bounds', async () => {
    ipc.getGeneralLedger.mockResolvedValue([row]);
    await useGeneralLedgerStore.getState().load('a1', '2026-12-01', '2026-12-31');
    expect(ipc.getGeneralLedger).toHaveBeenCalledWith('a1', '2026-12-01', '2026-12-31');
  });

  it('load sets error and stops loading on ipc failure', async () => {
    ipc.getGeneralLedger.mockRejectedValue(new Error('down'));
    await useGeneralLedgerStore.getState().load(null, null, null);
    expect(useGeneralLedgerStore.getState().error).toBe('Error: down');
    expect(useGeneralLedgerStore.getState().loading).toBe(false);
    expect(useGeneralLedgerStore.getState().rows).toEqual([]);
  });
});
