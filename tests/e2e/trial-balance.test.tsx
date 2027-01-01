import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Hoisted by vitest: mocks Tauri invoke before any component import resolves
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(),
}));

import { invoke } from '@tauri-apps/api/core';
import { TrialPage } from '@/router';

const mockInvoke = vi.mocked(invoke);

describe('Trial Balance Report (E2E)', () => {
  beforeEach(() => {
    mockInvoke.mockClear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('loads and displays trial balance via get_trial_balance command (all-time)', async () => {
    const mockRows = [
      {
        account_id: 'acc-1',
        code: '1000',
        name: 'Cash',
        currency: 'EUR',
        opening_minor: 0,
        total_debit_minor: 10000,
        total_credit_minor: 0,
      },
      {
        account_id: 'acc-2',
        code: '4000',
        name: 'Revenue',
        currency: 'EUR',
        opening_minor: 0,
        total_debit_minor: 0,
        total_credit_minor: 10000,
      },
      {
        account_id: 'acc-3',
        code: '2000',
        name: 'Accounts Payable',
        currency: 'EUR',
        opening_minor: 0,
        total_debit_minor: 0,
        total_credit_minor: 5000,
      },
      {
        account_id: 'acc-4',
        code: '5000',
        name: 'Expenses',
        currency: 'EUR',
        opening_minor: 0,
        total_debit_minor: 5000,
        total_credit_minor: 0,
      },
    ];

    mockInvoke.mockResolvedValue(mockRows);

    render(<TrialPage />);

    // Initial loading state
    expect(screen.getByText(/loading trial balance/i)).toBeInTheDocument();

    // Wait for load to complete
    await waitFor(() =>
      expect(screen.queryByText(/loading trial balance/i)).not.toBeInTheDocument()
    );

    // Verify Tauri command invoked with all-time bounds (null, null)
    expect(mockInvoke).toHaveBeenCalledTimes(1);
    expect(mockInvoke).toHaveBeenCalledWith('get_trial_balance', { start: null, end: null });

    // Verify table renders with correct rows
    expect(screen.getByText('1000')).toBeInTheDocument(); // Cash code
    expect(screen.getByText('Cash')).toBeInTheDocument();
    expect(screen.getByText('4000')).toBeInTheDocument();
    expect(screen.getByText('Revenue')).toBeInTheDocument();

    // Verify amounts displayed as formatted money (exponent 2 = 2 decimal places)
    expect(screen.getAllByText('€100.00').length).toBeGreaterThanOrEqual(1); // Cash debit
    expect(screen.getAllByText('€50.00').length).toBeGreaterThanOrEqual(1); // Expenses debit / AP credit

    // Verify balance invariant: total debits == total credits across all accounts
    const table = screen.getByRole('table');
    const rows = table.querySelectorAll('tbody tr');

    let totalDebit = 0;
    let totalCredit = 0;
    rows.forEach(row => {
      const cells = row.querySelectorAll('td');
      // cells: [Code, Name, Currency, Opening, Debit, Credit, Net, Closing]
      // Parse formatted money (e.g., "€100.00" -> 10000)
      const parseMoney = (text: string) =>
        Math.round(parseFloat(text.replace(/[^0-9.-]/g, '')) * 100);
      totalDebit += parseMoney(cells[4].textContent || '0');
      totalCredit += parseMoney(cells[5].textContent || '0');
    });
    expect(totalDebit).toBe(totalCredit);
    expect(totalDebit).toBe(15000);

    // Verify net and closing calculations per row
    rows.forEach(row => {
      const cells = row.querySelectorAll('td');
      const parseMoney = (text: string) =>
        Math.round(parseFloat(text.replace(/[^0-9.-]/g, '')) * 100);
      const opening = parseMoney(cells[3].textContent || '0');
      const debit = parseMoney(cells[4].textContent || '0');
      const credit = parseMoney(cells[5].textContent || '0');
      const net = parseMoney(cells[6].textContent || '0');
      const closing = parseMoney(cells[7].textContent || '0');

      expect(net).toBe(debit - credit);
      expect(closing).toBe(opening + net);
    });
  });

  it('passes date range to get_trial_balance when start/end are set', async () => {
    mockInvoke.mockResolvedValue([]);

    render(<TrialPage />);
    await waitFor(() =>
      expect(screen.queryByText(/loading trial balance/i)).not.toBeInTheDocument()
    );

    const startInput = screen.getByLabelText(/start/i);
    const endInput = screen.getByLabelText(/end/i);

    fireEvent.change(startInput, { target: { value: '2026-01-01' } });
    await waitFor(() =>
      expect(mockInvoke).toHaveBeenCalledWith('get_trial_balance', {
        start: '2026-01-01',
        end: null,
      })
    );

    mockInvoke.mockClear();
    fireEvent.change(endInput, { target: { value: '2026-12-31' } });
    await waitFor(() =>
      expect(mockInvoke).toHaveBeenCalledWith('get_trial_balance', {
        start: '2026-01-01',
        end: '2026-12-31',
      })
    );
  });

  it('clears date range and reloads all-time when Clear button clicked', async () => {
    mockInvoke.mockResolvedValue([]);

    render(<TrialPage />);
    await waitFor(() =>
      expect(screen.queryByText(/loading trial balance/i)).not.toBeInTheDocument()
    );

    const startInput = screen.getByLabelText(/start/i);
    fireEvent.change(startInput, { target: { value: '2026-01-01' } });
    await waitFor(() =>
      expect(mockInvoke).toHaveBeenCalledWith('get_trial_balance', {
        start: '2026-01-01',
        end: null,
      })
    );

    const clearButton = screen.getByRole('button', { name: /clear/i });
    fireEvent.click(clearButton);

    await waitFor(() =>
      expect(mockInvoke).toHaveBeenCalledWith('get_trial_balance', { start: null, end: null })
    );
  });

  it('displays error when get_trial_balance fails', async () => {
    mockInvoke.mockRejectedValue(new Error('Database locked'));

    render(<TrialPage />);
    await waitFor(() => expect(screen.getByText(/error: database locked/i)).toBeInTheDocument());
  });

  it('shows "No accounts to report" when trial balance returns empty', async () => {
    mockInvoke.mockResolvedValue([]);

    render(<TrialPage />);
    await waitFor(() => expect(screen.getByText(/no accounts to report/i)).toBeInTheDocument());
  });
});
