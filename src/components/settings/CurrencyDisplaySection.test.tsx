import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CurrencyDisplaySection from './CurrencyDisplaySection';

const mockGetSetting = vi.hoisted(() => vi.fn());
const mockSetSetting = vi.hoisted(() => vi.fn());

vi.mock('@/lib/ipc/setting', () => ({
  getSetting: mockGetSetting,
  setSetting: mockSetSetting,
}));

const profile = { id: 'user-1', currency: 'RIAL' };

beforeEach(() => {
  mockGetSetting.mockReset();
  mockSetSetting.mockReset();
  mockGetSetting.mockResolvedValue(null);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('CurrencyDisplaySection', () => {
  it('renders canonical currency select, symbol input, and persian digit toggle', () => {
    render(<CurrencyDisplaySection profile={profile} />);
    expect(screen.getByLabelText(/واحد پایه ذخیره‌سازی/)).toBeInTheDocument();
    expect(screen.getByLabelText(/نماد نمایشی/)).toBeInTheDocument();
    expect(screen.getByLabelText(/نمایش اعداد با رقم فارسی/)).toBeInTheDocument();
  });

  it('displays symbol with Persian digits via toFaDigits', async () => {
    mockGetSetting.mockResolvedValue({
      key: 'currency-display:symbol',
      value: 'تومان',
      profile_id: 'user-1',
      updated_at: '2026-12-21T00:00:00Z',
    });
    render(<CurrencyDisplaySection profile={profile} />);
    await waitFor(() => {
      expect(screen.getByText(/نمایش \(فارسی\): تومان/)).toBeInTheDocument();
    });
  });

  it('calls set_setting on save with current values', async () => {
    render(<CurrencyDisplaySection profile={profile} />);
    fireEvent.change(screen.getByLabelText(/نماد نمایشی/), {
      target: { value: 'rial' },
    });
    fireEvent.click(screen.getByText('ذخیره'));
    await vi.waitFor(() => {
      expect(mockSetSetting).toHaveBeenCalled();
    });
    const calls = mockSetSetting.mock.calls;
    const symbolCall = calls.find(c => c[0] === 'currency-display:symbol');
    expect(symbolCall).toBeDefined();
    expect(symbolCall![1]).toBe('rial');
    expect(symbolCall![2]).toBe('user-1');
  });

  it('does not call set_setting when reset discards without saving', async () => {
    render(<CurrencyDisplaySection profile={profile} />);
    fireEvent.change(screen.getByLabelText(/نماد نمایشی/), {
      target: { value: 'rial' },
    });
    expect(screen.getByText('بازنشانی')).not.toBeDisabled();
    fireEvent.click(screen.getByText('بازنشانی'));
    expect(mockSetSetting).not.toHaveBeenCalled();
  });
});
