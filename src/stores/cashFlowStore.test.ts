import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useCashFlowState } from './cashFlowStore';
import * as cashFlowIpc from '@/lib/ipc/reportsCashFlow';
import type { CashFlowRow } from '@/types';

vi.mock('@/lib/ipc/reportsCashFlow', () => ({
  getCashFlow: vi.fn(),
}));

const ipc = vi.mocked(cashFlowIpc);

const row: CashFlowRow = {
  category: 'operating',
  account_id: 'a1',
  code: '4100',
  name: 'فروش',
  account_type: 'revenue',
  currency: 'EUR',
  minor_unit_exponent: 2,
  inflow_minor: 200,
  outflow_minor: 0,
  net_minor: 200,
};

beforeEach(() => {
  vi.clearAllMocks();
  useCashFlowState.setState({ rows: [], loading: false, error: '' });
});

describe('useCashFlowState', () => {
  it('load calls ipc with null for blank bounds and stores rows', async () => {
    ipc.getCashFlow.mockResolvedValue([row]);
    await useCashFlowState.getState().load(null, null);
    expect(ipc.getCashFlow).toHaveBeenCalledWith(null, null);
    expect(useCashFlowState.getState().rows).toEqual([row]);
    expect(useCashFlowState.getState().loading).toBe(false);
    expect(useCashFlowState.getState().error).toBe('');
  });

  it('load forwards start and end bounds', async () => {
    ipc.getCashFlow.mockResolvedValue([row]);
    await useCashFlowState.getState().load('2026-12-01', '2026-12-31');
    expect(ipc.getCashFlow).toHaveBeenCalledWith('2026-12-01', '2026-12-31');
  });

  it('load sets error and stops loading on ipc failure', async () => {
    ipc.getCashFlow.mockRejectedValue(new Error('down'));
    await useCashFlowState.getState().load(null, null);
    expect(useCashFlowState.getState().error).toBe('Error: down');
    expect(useCashFlowState.getState().loading).toBe(false);
    expect(useCashFlowState.getState().rows).toEqual([]);
  });
});
