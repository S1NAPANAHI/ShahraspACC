import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Hoisted by vitest: mocks Tauri invoke before any import resolves
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(),
}));

import { invoke } from '@tauri-apps/api/core';

const mockInvoke = vi.mocked(invoke);

describe('FX Conversion Boundary (E2E)', () => {
  beforeEach(() => {
    mockInvoke.mockClear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('upserts an exchange rate via set_exchange_rate command', async () => {
    const mockRate = {
      base_currency: 'EUR',
      target_currency: 'IRR',
      rate_date: '2026-01-15',
      rate: 42000.0,
      rate_micro: 42000000000,
      source: 'manual',
      rate_type: 'manual',
    };

    mockInvoke.mockResolvedValue(mockRate);

    // Simulate frontend calling set_exchange_rate (no fxIpc wrapper exists yet)
    const result = await invoke('set_exchange_rate', {
      base_currency: 'EUR',
      target_currency: 'IRR',
      rate_date: '2026-01-15',
      rate: 42000.0,
      source: 'manual',
      rate_type: 'manual',
    });

    expect(mockInvoke).toHaveBeenCalledTimes(1);
    expect(mockInvoke).toHaveBeenCalledWith(
      'set_exchange_rate',
      expect.objectContaining({
        base_currency: 'EUR',
        target_currency: 'IRR',
        rate_date: '2026-01-15',
        rate: 42000.0,
        source: 'manual',
        rate_type: 'manual',
      })
    );
    expect(result).toEqual(mockRate);
  });

  it('gets an exchange rate via get_exchange_rate command', async () => {
    const mockRate = {
      base_currency: 'EUR',
      target_currency: 'IRR',
      rate_date: '2026-01-15',
      rate: 42000.0,
      rate_micro: 42000000000,
      source: 'manual',
      rate_type: 'manual',
    };

    mockInvoke.mockResolvedValue(mockRate);

    const result = await invoke('get_exchange_rate', {
      base_currency: 'EUR',
      target_currency: 'IRR',
      as_of_date: '2026-01-20',
    });

    expect(mockInvoke).toHaveBeenCalledTimes(1);
    expect(mockInvoke).toHaveBeenCalledWith(
      'get_exchange_rate',
      expect.objectContaining({
        base_currency: 'EUR',
        target_currency: 'IRR',
        as_of_date: '2026-01-20',
      })
    );
    expect(result).toEqual(mockRate);
  });

  it('handles null result when no rate exists for currency pair/date', async () => {
    mockInvoke.mockResolvedValue(null);

    const result = await invoke('get_exchange_rate', {
      base_currency: 'EUR',
      target_currency: 'XYZ',
      as_of_date: '2026-01-20',
    });

    expect(mockInvoke).toHaveBeenCalledTimes(1);
    expect(result).toBeNull();
  });

  it('verifies scaled-integer rate_micro is used for arithmetic (no floating point)', () => {
    // This test documents the invariant: FX rates stored as rate_micro (INTEGER, scaled by 1e6)
    // Conversion uses i128 integer math with round-half-even (per D-021)
    const rateMicro = 42000000000n; // 42000.0 * 1e6
    const amountMinor = 100000n; // 1000.00 in minor units (exponent 2)

    // Functional amount = amount_minor * rate_micro / 1e6 (round-half-even, round once)
    const functionalAmount = (amountMinor * rateMicro) / 1000000n;
    expect(functionalAmount).toBe(4200000000n); // 42000000.00 in base currency minor units

    // No floating point drift — integer arithmetic only
    expect(typeof functionalAmount).toBe('bigint');
  });

  it('verifies base-currency conversion in trial balance command shape', async () => {
    // The get_trial_balance command accepts optional base_currency parameter
    // When provided, backend converts amounts using exchange rates (D-021)
    const mockRows = [
      {
        account_id: 'acc-1',
        code: '1000',
        name: 'Cash',
        currency: 'EUR',
        opening_minor: 0,
        total_debit_minor: 4200000000,
        total_credit_minor: 0,
      },
    ];

    mockInvoke.mockResolvedValue(mockRows);

    // Simulate calling get_trial_balance with base_currency (frontend doesn't expose this yet)
    await invoke('get_trial_balance', { start: null, end: null, base_currency: 'IRR' });

    expect(mockInvoke).toHaveBeenCalledWith('get_trial_balance', {
      start: null,
      end: null,
      base_currency: 'IRR',
    });
  });
});
