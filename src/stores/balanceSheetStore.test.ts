import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useBalanceSheetStore } from './balanceSheetStore';
import * as balanceSheetIpc from '@/lib/ipc/reports';
import type { BalanceSheetRow } from '@/types';

vi.mock('@/lib/ipc/reports', () => ({
  getProfitLoss: vi.fn(),
  getBalanceSheet: vi.fn(),
  getGeneralLedger: vi.fn(),
  getTrialBalance: vi.fn(),
  listJournalEntries: vi.fn(),
}));

const ipc = vi.mocked(balanceSheetIpc);

const row: BalanceSheetRow = {
  account_id: 'a1',
  code: '1100',
  name: 'نقد',
  account_type: 'asset',
  currency: 'EUR',
  minor_unit_exponent: 2,
  balance_minor: 1400,
};

beforeEach(() => {
  vi.clearAllMocks();
  useBalanceSheetStore.setState({ rows: [], loading: false, error: '' });
});

describe('useBalanceSheetStore', () => {
  it('load calls ipc with null as_of for blank and stores rows', async () => {
    ipc.getBalanceSheet.mockResolvedValue([row]);
    await useBalanceSheetStore.getState().load(null);
    expect(ipc.getBalanceSheet).toHaveBeenCalledWith(null);
    expect(useBalanceSheetStore.getState().rows).toEqual([row]);
    expect(useBalanceSheetStore.getState().loading).toBe(false);
    expect(useBalanceSheetStore.getState().error).toBe('');
  });

  it('load forwards as_of bound', async () => {
    ipc.getBalanceSheet.mockResolvedValue([row]);
    await useBalanceSheetStore.getState().load('2026-12-10');
    expect(ipc.getBalanceSheet).toHaveBeenCalledWith('2026-12-10');
  });

  it('load sets error and stops loading on ipc failure', async () => {
    ipc.getBalanceSheet.mockRejectedValue(new Error('down'));
    await useBalanceSheetStore.getState().load(null);
    expect(useBalanceSheetStore.getState().error).toBe('Error: down');
    expect(useBalanceSheetStore.getState().loading).toBe(false);
    expect(useBalanceSheetStore.getState().rows).toEqual([]);
  });
});
