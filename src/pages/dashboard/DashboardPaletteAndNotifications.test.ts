import { describe, it, expect } from 'vitest';
import { getDashboardCommandPaletteItems } from './DashboardPaletteAndNotifications';

describe('dashboard command palette report links', () => {
  it('points profit/loss, balance sheet, and general ledger to real routes', () => {
    const items = getDashboardCommandPaletteItems();
    const byKey = Object.fromEntries(items.map(i => [i.key, i]));

    const pl = byKey['pl-report'];
    expect(pl).toBeDefined();
    pl!.onSelect();
    expect(window.location.href).toContain('#/profit-loss');

    const bs = byKey['bs-report'];
    expect(bs).toBeDefined();
    bs.onSelect();
    expect(window.location.href).toContain('#/balance-sheet');

    const gl = byKey['gl-report'];
    expect(gl).toBeDefined();
    gl.onSelect();
    expect(window.location.href).toContain('#/general-ledger');

    // no legacy /reports/pl or /reports/bs links
    expect(byKey['reports/pl']).toBeUndefined();
    expect(byKey['reports/bs']).toBeUndefined();
    const aging = byKey['ar-ap-aging'];
    expect(aging).toBeDefined();
    aging!.onSelect();
    expect(window.location.href).toContain('#/ar-ap-aging');
  });

  it('keeps trial balance route unchanged', () => {
    const byKey = Object.fromEntries(getDashboardCommandPaletteItems().map(i => [i.key, i]));
    byKey['trial-balance']!.onSelect();
    expect(window.location.href).toContain('#/trial');
  });
});
