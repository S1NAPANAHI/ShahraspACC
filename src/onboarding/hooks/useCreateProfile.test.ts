import { beforeEach, describe, expect, it, vi } from 'vitest';

const { invokeMock, listProfilesMock } = vi.hoisted(() => ({
  invokeMock: vi.fn(),
  listProfilesMock: vi.fn(),
}));

vi.mock('@tauri-apps/api/core', () => ({ invoke: invokeMock }));
vi.mock('@/lib/ipc/onboarding', () => ({ listProfiles: listProfilesMock }));

import {
  createOnboardingUsername,
  createProfile,
  findProfileByUsername,
  isDuplicateUsernameError,
} from './useCreateProfile';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';

const baseData = {
  businessName: 'Test Biz',
  currency: 'RIAL' as const,
  coaTemplate: 'minimal',
  fiscalYearStart: '03-21',
  password: 'Password123!',
  confirmPassword: 'Password123!',
  securityAnswers: {},
  username: 'user_abc12345',
};

const makeProfile = (id: string, username: string): OnboardingProfile => ({
  id,
  username,
  business_name: 'Test Biz',
  currency: 'IRR',
  fiscal_year_start: '03-21',
  coa_template: 'minimal',
  modules: ['journal'],
  is_dev_mode: false,
});

describe('useCreateProfile recovery', () => {
  beforeEach(() => {
    invokeMock.mockReset();
    listProfilesMock.mockReset();
  });

  it('passes the supplied username to complete_setup and returns the created profile', async () => {
    const created = makeProfile('u1', baseData.username);
    invokeMock.mockResolvedValue(created);

    const result = await createProfile(baseData);

    expect(invokeMock).toHaveBeenCalledWith('onboarding_complete_setup', {
      business_name: 'Test Biz',
      currency: 'RIAL',
      fiscal_year_start: '03-21',
      coa_template: 'minimal',
      username: baseData.username,
      password: 'Password123!',
      security_answers: {},
    });
    expect(result).toBe(created);
  });

  it('on a duplicate-username error, lists profiles and returns the exact matching profile', async () => {
    const existing = makeProfile('existing', baseData.username);
    invokeMock.mockRejectedValue({
      code: 'invalid_input',
      message: 'Username already exists',
    });
    listProfilesMock.mockResolvedValue([makeProfile('other', 'someone_else'), existing]);

    const result = await createProfile(baseData);

    expect(result).toBe(existing);
    expect(listProfilesMock).toHaveBeenCalledWith(false);
  });

  it('recovers from a SQLite unique-constraint string for a duplicate username', async () => {
    const existing = makeProfile('existing', baseData.username);
    invokeMock.mockRejectedValue('UNIQUE constraint failed: users.username');
    listProfilesMock.mockResolvedValue([makeProfile('other', 'someone_else'), existing]);

    const result = await createProfile(baseData);

    expect(result).toBe(existing);
    expect(listProfilesMock).toHaveBeenCalledWith(false);
  });

  it('rethrows the original error when a duplicate has no matching profile', async () => {
    const original = new Error('Username already exists');
    invokeMock.mockRejectedValue(original);
    listProfilesMock.mockResolvedValue([makeProfile('other', 'someone_else')]);

    await expect(createProfile(baseData)).rejects.toBe(original);
    expect(listProfilesMock).toHaveBeenCalledTimes(1);
  });

  it('rethrows non-duplicate errors without calling listProfiles', async () => {
    const original = new Error('boom');
    invokeMock.mockRejectedValue(original);

    await expect(createProfile(baseData)).rejects.toBe(original);
    expect(listProfilesMock).not.toHaveBeenCalled();
  });

  it('detects duplicate-username errors in object and string forms', () => {
    expect(
      isDuplicateUsernameError({ code: 'invalid_input', message: 'Username already exists' })
    ).toBe(true);
    expect(isDuplicateUsernameError('USERNAME ALREADY EXISTS')).toBe(true);
    expect(isDuplicateUsernameError(new Error('boom'))).toBe(false);
  });

  it('recognizes the string error form and still recovers', async () => {
    const existing = makeProfile('existing', baseData.username);
    invokeMock.mockRejectedValue('Username already exists');
    listProfilesMock.mockResolvedValue([existing]);

    await expect(createProfile(baseData)).resolves.toBe(existing);
  });

  it('matches profiles by exact username only', () => {
    const exact = makeProfile('exact', 'user_abc12345');
    const prefix = makeProfile('prefix', 'user_abc1234');
    expect(findProfileByUsername([prefix, exact], baseData.username)).toBe(exact);
  });

  it('generates usernames with the expected prefix and length', () => {
    const name = createOnboardingUsername();
    expect(name).toMatch(/^user_[0-9a-f]{8}$/);
  });
});
