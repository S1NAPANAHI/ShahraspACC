import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import CreateProfileScreen from './screens/CreateProfileScreen';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';

const { invokeMock, listProfilesMock } = vi.hoisted(() => ({
  invokeMock: vi.fn(),
  listProfilesMock: vi.fn(),
}));

vi.mock('@tauri-apps/api/core', () => ({ invoke: invokeMock }));
vi.mock('@/lib/ipc/onboarding', () => ({ listProfiles: listProfilesMock }));

type SetupArgs = {
  business_name: string;
  currency: string;
  fiscal_year_start: string;
  coa_template: string;
  username: string;
  password: string;
  security_answers: Record<string, string>;
};

class FakeBackend {
  users: string[] = [];
  workspaces: string[] = [];
  accounts: string[] = [];
  sequences: string[] = [];
  fiscalPeriods: string[] = [];
  profiles: OnboardingProfile[] = [];
  setupCalls: SetupArgs[] = [];
  lostResponseNext = false;
  failNext: string | null = null;
  duplicateStringNext = false;

  invoke = async (command: string, args?: Record<string, unknown>) => {
    if (command === 'onboarding_list_profiles') {
      return this.profiles.filter(profile => !profile.is_dev_mode);
    }
    if (command !== 'onboarding_complete_setup') throw new Error(`unexpected command ${command}`);
    const setup = args as unknown as SetupArgs;
    this.setupCalls.push(setup);
    if (this.users.includes(setup.username)) {
      throw this.duplicateStringNext
        ? 'UNIQUE constraint failed: users.username'
        : { code: 'invalid_input', message: 'Username already exists' };
    }
    const profile = this.commit(setup);
    if (this.failNext) {
      const failure = this.failNext;
      this.failNext = null;
      throw failure;
    }
    if (this.lostResponseNext) {
      this.lostResponseNext = false;
      throw 'IPC response lost';
    }
    return profile;
  };

  private commit(args: SetupArgs): OnboardingProfile {
    const accountBase = this.accounts.length + 1;
    this.users.push(args.username);
    this.workspaces.push(`w_${this.workspaces.length + 1}`);
    this.accounts.push(`a_${accountBase}`, `a_${accountBase + 1}`, `a_${accountBase + 2}`);
    this.sequences.push(`s_${this.sequences.length + 1}`);
    this.fiscalPeriods.push(`f_${this.fiscalPeriods.length + 1}`);
    const profile: OnboardingProfile = {
      id: `u_${this.users.length}`,
      username: args.username,
      business_name: args.business_name,
      currency: args.currency,
      fiscal_year_start: args.fiscal_year_start,
      coa_template: args.coa_template,
      modules: ['journal'],
      is_dev_mode: false,
    };
    this.profiles.push(profile);
    return profile;
  }
}

const fillCleanForm = () => {
  fireEvent.change(screen.getByPlaceholderText('مثلاً فروشگاه نمونه پارسیان'), {
    target: { value: 'Test Shop' },
  });
  fireEvent.change(screen.getByPlaceholderText('حداقل ۸ کاراکتر'), {
    target: { value: 'Password123!' },
  });
  fireEvent.change(screen.getByPlaceholderText('تکرار رمز عبور'), {
    target: { value: 'Password123!' },
  });
  const answers = screen.getAllByPlaceholderText('پاسخ خود را وارد کنید');
  expect(answers).toHaveLength(3);
  fireEvent.change(answers[0], { target: { value: 'Answer One' } });
  fireEvent.change(answers[1], { target: { value: 'Answer Two' } });
  fireEvent.change(answers[2], { target: { value: 'Answer Three' } });
};

const submit = () => fireEvent.click(screen.getByRole('button', { name: /ایجاد و ورود/ }));

const expectSingleProfileState = (backend: FakeBackend) => {
  expect(backend.users).toHaveLength(1);
  expect(backend.workspaces).toHaveLength(1);
  expect(backend.accounts).toHaveLength(3);
  expect(backend.sequences).toHaveLength(1);
  expect(backend.fiscalPeriods).toHaveLength(1);
};

describe('CreateProfileScreen onboarding integration', () => {
  let backend: FakeBackend;

  beforeEach(() => {
    backend = new FakeBackend();
    invokeMock.mockReset();
    listProfilesMock.mockReset();
    invokeMock.mockImplementation(backend.invoke);
    listProfilesMock.mockImplementation(async () => backend.profiles.filter(p => !p.is_dev_mode));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('creates exactly one profile on a clean first run with stable form values', async () => {
    const onSuccess = vi.fn();
    render(<CreateProfileScreen isOpen onClose={vi.fn()} onSuccess={onSuccess} />);

    fillCleanForm();
    submit();

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(invokeMock).toHaveBeenCalledTimes(1);
    expect(listProfilesMock).not.toHaveBeenCalled();
    expect(backend.setupCalls).toHaveLength(1);
    expect(backend.setupCalls[0]).toMatchObject({
      business_name: 'Test Shop',
      currency: 'RIAL',
      fiscal_year_start: '03-21',
      coa_template: 'standard',
      password: 'Password123!',
      security_answers: {
        mother_maiden: 'Answer One',
        first_pet: 'Answer Two',
        birth_city: 'Answer Three',
      },
    });
    expect(backend.setupCalls[0].username).toMatch(/^user_[0-9a-f]{8}$/);
    expect(onSuccess).toHaveBeenCalledWith(backend.profiles[0]);
    expectSingleProfileState(backend);
  });

  it('recovers a committed profile after a lost response without creating a duplicate', async () => {
    backend.lostResponseNext = true;
    const onSuccess = vi.fn();
    render(<CreateProfileScreen isOpen onClose={vi.fn()} onSuccess={onSuccess} />);

    fillCleanForm();
    submit();
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('IPC response lost'));
    expect(onSuccess).not.toHaveBeenCalled();
    expect(backend.users).toHaveLength(1);
    const firstUsername = backend.setupCalls[0].username;
    backend.duplicateStringNext = true;

    submit();
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(backend.setupCalls).toHaveLength(2);
    expect(backend.setupCalls[1].username).toBe(firstUsername);
    expect(listProfilesMock).toHaveBeenCalledWith(false);
    expect(onSuccess).toHaveBeenCalledWith(backend.profiles[0]);
    expectSingleProfileState(backend);
  });

  it('shows a plain-string backend error instead of "undefined"', async () => {
    backend.failNext = 'database error: disk I/O error';
    const onSuccess = vi.fn();
    render(<CreateProfileScreen isOpen onClose={vi.fn()} onSuccess={onSuccess} />);

    fillCleanForm();
    submit();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('database error: disk I/O error');
    expect(alert).not.toHaveTextContent('undefined');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('makes no network requests while creating a profile', async () => {
    const fetchSpy = vi.fn(() => Promise.reject(new Error('network disabled')));
    const xhrOpenSpy = vi.spyOn(XMLHttpRequest.prototype, 'open');
    vi.stubGlobal('fetch', fetchSpy);
    const onSuccess = vi.fn();
    render(<CreateProfileScreen isOpen onClose={vi.fn()} onSuccess={onSuccess} />);

    fillCleanForm();
    submit();

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrOpenSpy).not.toHaveBeenCalled();
  });
});
