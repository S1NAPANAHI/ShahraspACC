import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import SettingsMoneyText from './SettingsMoneyText';

const mockGetSetting = vi.hoisted(() => vi.fn());
const mockSetSetting = vi.hoisted(() => vi.fn());

vi.mock('@/lib/ipc/setting', () => ({
  getSetting: mockGetSetting,
  setSetting: mockSetSetting,
}));

const profileId = 'user-1';

beforeEach(() => {
  mockGetSetting.mockReset();
  mockSetSetting.mockReset();
  mockGetSetting.mockResolvedValue(null);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SettingsMoneyText', () => {
  it('defaults to Persian digits when no setting is persisted', async () => {
    render(<SettingsMoneyText minor={123456} exponent={2} profileId={profileId} />);
    await waitFor(() => {
      expect(screen.getByText('۱,۲۳۴.۵۶')).toBeInTheDocument();
    });
  });

  it('shows Persian digits when setting is persisted true', async () => {
    mockGetSetting.mockResolvedValue({
      key: 'currency-display:persian_digits',
      value: 'true',
      profile_id: profileId,
      updated_at: '2026-12-25T00:00:00Z',
    });
    render(<SettingsMoneyText minor={123456} exponent={2} profileId={profileId} />);
    await waitFor(() => {
      expect(screen.getByText('۱,۲۳۴.۵۶')).toBeInTheDocument();
    });
  });

  it('shows Latin digits when setting is persisted false', async () => {
    mockGetSetting.mockResolvedValue({
      key: 'currency-display:persian_digits',
      value: 'false',
      profile_id: profileId,
      updated_at: '2026-12-25T00:00:00Z',
    });
    render(<SettingsMoneyText minor={123456} exponent={2} profileId={profileId} />);
    await waitFor(() => {
      expect(screen.getByText('1,234.56')).toBeInTheDocument();
    });
  });

  it('renders unit label with the selected digits', async () => {
    mockGetSetting.mockResolvedValue({
      key: 'currency-display:persian_digits',
      value: 'false',
      profile_id: profileId,
      updated_at: '2026-12-25T00:00:00Z',
    });
    render(<SettingsMoneyText minor={5000} exponent={0} unit="تومان" profileId={profileId} />);
    await waitFor(() => {
      expect(screen.getByText('5,000')).toBeInTheDocument();
      expect(screen.getByText(/تومان/)).toBeInTheDocument();
    });
  });

  it('switches output when remounted with a different persisted setting', async () => {
    mockGetSetting.mockResolvedValue({
      key: 'currency-display:persian_digits',
      value: 'true',
      profile_id: profileId,
      updated_at: '2026-12-25T00:00:00Z',
    });
    const { unmount } = render(
      <SettingsMoneyText minor={100} exponent={0} profileId={profileId} />
    );
    await waitFor(() => {
      expect(screen.getByText('۱۰۰')).toBeInTheDocument();
    });
    unmount();

    mockGetSetting.mockResolvedValue({
      key: 'currency-display:persian_digits',
      value: 'false',
      profile_id: profileId,
      updated_at: '2026-12-25T00:00:01Z',
    });
    render(<SettingsMoneyText minor={100} exponent={0} profileId={profileId} />);
    await waitFor(() => {
      expect(screen.getByText('100')).toBeInTheDocument();
    });
  });
});
