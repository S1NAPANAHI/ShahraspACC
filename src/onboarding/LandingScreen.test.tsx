import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import LandingScreen from './screens/LandingScreen';

const { listProfilesMock } = vi.hoisted(() => ({ listProfilesMock: vi.fn() }));

vi.mock('@/lib/ipc/onboarding', () => ({ listProfiles: listProfilesMock }));

type Profile = {
  id: string;
  username: string;
  business_name: string;
  currency?: string;
  is_dev_mode: boolean;
  coa_template?: string;
};

const renderScreen = () => {
  const onCreateProfile = vi.fn();
  const onProfileSelect = vi.fn();
  render(<LandingScreen onCreateProfile={onCreateProfile} onProfileSelect={onProfileSelect} />);
  return { onCreateProfile, onProfileSelect };
};

const devProfile: Profile = {
  id: 'dev',
  username: 'dev',
  business_name: 'پروفایل توسعه',
  currency: 'TOMAN',
  coa_template: 'full',
  is_dev_mode: true,
};

beforeEach(() => {
  localStorage.clear();
  listProfilesMock.mockReset();
  listProfilesMock.mockResolvedValue([]);
});

describe('LandingScreen', () => {
  it('shows the new empty-state copy and hides the old heading', async () => {
    renderScreen();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'انتخاب پروفایل' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/برای شروع کار، یک پروفایل را انتخاب کنید یا پروفایل جدیدی بسازید\./)
    ).toBeInTheDocument();
    expect(screen.getByText('هنوز پروفایلی ثبت نشده است')).toBeInTheDocument();
    expect(
      screen.getByText(/اولین پروفایل خود را برای مدیریت حساب‌ها و اسناد مالی ایجاد کنید\./)
    ).toBeInTheDocument();
    expect(screen.queryByText(/پروفایل خود را بسازید/)).not.toBeInTheDocument();
  });

  it('calls onCreateProfile once when the primary CTA is clicked', async () => {
    const { onCreateProfile } = renderScreen();
    await screen.findByRole('heading', { level: 1, name: 'انتخاب پروفایل' });

    fireEvent.click(screen.getByRole('button', { name: /ایجاد پروفایل جدید/ }));

    expect(onCreateProfile).toHaveBeenCalledTimes(1);
  });

  it('calls onCreateProfile once when the form is submitted', async () => {
    const { onCreateProfile } = renderScreen();
    await screen.findByRole('heading', { level: 1, name: 'انتخاب پروفایل' });

    const form = screen.getByRole('button', { name: /ایجاد پروفایل جدید/ }).closest('form');
    expect(form).not.toBeNull();
    fireEvent.submit(form as HTMLFormElement);

    expect(onCreateProfile).toHaveBeenCalledTimes(1);
  });

  it('renders profile rows with template and currency and selects on click', async () => {
    listProfilesMock.mockResolvedValue([
      {
        id: 'p1',
        username: 'shop',
        business_name: 'فروشگاه نمونه',
        currency: 'RIAL',
        coa_template: 'standard',
        is_dev_mode: false,
      },
      devProfile,
    ]);

    const { onProfileSelect } = renderScreen();
    await screen.findByRole('heading', { level: 1, name: 'انتخاب پروفایل' });

    const row = screen.getByRole('button', { name: /فروشگاه نمونه/ });
    expect(row).toBeInTheDocument();
    expect(screen.getByText(/استاندارد • ریال/)).toBeInTheDocument();

    fireEvent.click(row);

    expect(onProfileSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'p1', business_name: 'فروشگاه نمونه' })
    );
  });

  it('passes show_dev_bubble=false and hides dev profiles by default', async () => {
    listProfilesMock.mockResolvedValue([devProfile]);

    renderScreen();
    await screen.findByRole('heading', { level: 1, name: 'انتخاب پروفایل' });

    expect(listProfilesMock).toHaveBeenCalledWith(false);
    expect(screen.queryByRole('button', { name: /پروفایل توسعه/ })).not.toBeInTheDocument();
    expect(screen.getByText('هنوز پروفایلی ثبت نشده است')).toBeInTheDocument();
  });

  it('passes show_dev_bubble=true and includes dev profiles when enabled', async () => {
    localStorage.setItem('show_dev_bubble', 'true');
    listProfilesMock.mockResolvedValue([devProfile]);

    renderScreen();
    await screen.findByRole('heading', { level: 1, name: 'انتخاب پروفایل' });

    expect(listProfilesMock).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: /پروفایل توسعه/ })).toBeInTheDocument();
    expect(screen.getByText(/توسعه.*دهنده • تومان/)).toBeInTheDocument();
  });

  it('toggles the manual restore info with aria-expanded and aria-controls', async () => {
    renderScreen();
    await screen.findByRole('heading', { level: 1, name: 'انتخاب پروفایل' });

    const toggle = screen.getByRole('button', { name: /بازیابی از فایل پشتیبان/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'landing-restore-info');

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById('landing-restore-info')).toBeInTheDocument();
    expect(screen.getByText(/این عمل دادهٔ فعلی را جایگزین می‌کند/)).toBeInTheDocument();
    expect(screen.getByText(/در دسترس نیست/)).toBeInTheDocument();

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById('landing-restore-info')).not.toBeInTheDocument();
  });

  it('falls back to the empty state when listProfiles fails', async () => {
    listProfilesMock.mockRejectedValue(new Error('ipc unavailable'));

    renderScreen();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'انتخاب پروفایل' })
    ).toBeInTheDocument();
    expect(screen.getByText('هنوز پروفایلی ثبت نشده است')).toBeInTheDocument();
  });
});
