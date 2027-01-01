import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const { setProfileModulesMock, getProfileMock, setProfileMock } = vi.hoisted(() => ({
  setProfileModulesMock: vi.fn(),
  getProfileMock: vi.fn(),
  setProfileMock: vi.fn(),
}));

vi.mock('@/lib/ipc/profile', () => ({ setProfileModules: setProfileModulesMock }));
vi.mock('@/lib/ipc/onboarding', () => ({ getProfile: getProfileMock }));
vi.mock('@/stores/profileStore', () => ({
  useProfileStore: { getState: () => ({ setProfile: setProfileMock }) },
}));

import ModuleTogglesSection from './ModuleTogglesSection';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';

const baseProfile: OnboardingProfile = {
  id: 'p1',
  username: 'owner',
  business_name: 'Test Shop',
  currency: 'RIAL',
  fiscal_year_start: '03-21',
  coa_template: 'standard',
  modules: ['entries'],
  is_dev_mode: false,
};

function toggle(name: string) {
  fireEvent.click(screen.getByRole('switch', { name }));
}

describe('ModuleTogglesSection', () => {
  beforeEach(() => {
    setProfileModulesMock.mockReset();
    getProfileMock.mockReset();
    setProfileMock.mockReset();
  });

  it('persists each toggle immediately and refreshes from the backend', async () => {
    setProfileModulesMock.mockResolvedValue(undefined);
    getProfileMock.mockResolvedValue({ ...baseProfile, modules: ['entries', 'calendar'] });

    render(<ModuleTogglesSection profile={baseProfile} />);
    toggle('تقویم');

    await waitFor(() =>
      expect(setProfileModulesMock).toHaveBeenCalledWith('p1', ['entries', 'calendar'])
    );
    await waitFor(() => expect(getProfileMock).toHaveBeenCalledWith('p1'));
    expect(setProfileMock).toHaveBeenCalledWith(
      expect.objectContaining({ modules: ['entries', 'calendar'] })
    );
    expect(screen.getByRole('switch', { name: 'تقویم' })).toBeChecked();
  });

  it('coalesces rapid toggles into one queued save with the latest list', async () => {
    let resolveFirst!: () => void;
    let resolveSecond!: () => void;
    setProfileModulesMock
      .mockReturnValueOnce(new Promise<void>(r => (resolveFirst = r)))
      .mockReturnValueOnce(new Promise<void>(r => (resolveSecond = r)));
    getProfileMock.mockResolvedValue({
      ...baseProfile,
      modules: ['entries', 'calendar', 'invoices'],
    });

    render(<ModuleTogglesSection profile={baseProfile} />);
    toggle('تقویم');
    toggle('فاکتورها');

    expect(setProfileModulesMock).toHaveBeenCalledTimes(1);
    expect(setProfileModulesMock).toHaveBeenCalledWith('p1', ['entries', 'calendar']);

    resolveFirst();
    await waitFor(() => expect(setProfileModulesMock).toHaveBeenCalledTimes(2));
    expect(setProfileModulesMock).toHaveBeenLastCalledWith('p1', [
      'entries',
      'calendar',
      'invoices',
    ]);

    resolveSecond();
    await waitFor(() => expect(getProfileMock).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('switch', { name: 'فاکتورها' })).toBeChecked();
  });

  it('rolls back the optimistic toggle and shows a clean Persian error', async () => {
    setProfileModulesMock.mockRejectedValue(
      new Error('invalid args `input` for command set_profile_modules: missing required key input')
    );
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<ModuleTogglesSection profile={baseProfile} />);
    toggle('تقویم');

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'خطا در فعال‌سازی ماژول‌ها. لطفاً دوباره تلاش کنید.'
      )
    );
    expect(setProfileModulesMock).toHaveBeenCalledWith('p1', ['entries', 'calendar']);
    expect(screen.getByRole('switch', { name: 'تقویم' })).not.toBeChecked();
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});