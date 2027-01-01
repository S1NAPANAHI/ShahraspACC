import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useArApAgingStore } from './arApAgingStore';
import * as reportsIpc from '@/lib/ipc/reportsAging';
import type { AgingRow } from '@/types';

vi.mock('@/lib/ipc/reportsAging', () => ({
  getArApAging: vi.fn(),
}));

const ipc = vi.mocked(reportsIpc);

const row: AgingRow = {
  account_id: 'a1',
  account_code: '1210',
  account_name: 'AR',
  currency: 'EUR',
  minor_unit_exponent: 2,
  total_minor: 100,
  buckets: [{ bucket: 'current', amount_minor: 100 }],
};

beforeEach(() => {
  vi.clearAllMocks();
  useArApAgingStore.setState({ rows: [], loading: false, error: '' });
});

describe('useArApAgingStore', () => {
  it('load calls ipc with null for blank as_of and stores rows', async () => {
    ipc.getArApAging.mockResolvedValue([row]);
    await useArApAgingStore.getState().load(null);
    expect(ipc.getArApAging).toHaveBeenCalledWith(null);
    expect(useArApAgingStore.getState().rows).toEqual([row]);
    expect(useArApAgingStore.getState().loading).toBe(false);
    expect(useArApAgingStore.getState().error).toBe('');
  });

  it('load forwards as_of date', async () => {
    ipc.getArApAging.mockResolvedValue([row]);
    await useArApAgingStore.getState().load('2026-12-31');
    expect(ipc.getArApAging).toHaveBeenCalledWith('2026-12-31');
  });

  it('load sets error and stops loading on ipc failure', async () => {
    ipc.getArApAging.mockRejectedValue(new Error('down'));
    await useArApAgingStore.getState().load(null);
    expect(useArApAgingStore.getState().error).toBe('Error: down');
    expect(useArApAgingStore.getState().loading).toBe(false);
    expect(useArApAgingStore.getState().rows).toEqual([]);
  });
});
