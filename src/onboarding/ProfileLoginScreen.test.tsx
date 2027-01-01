import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ProfileLoginScreen from './components/ProfileLoginScreen';

const { verifyLoginMock } = vi.hoisted(() => ({ verifyLoginMock: vi.fn() }));

vi.mock('@/lib/ipc/onboarding-auth', () => ({ verifyLogin: verifyLoginMock }));

const profile = {
  id: 'u1',
  username: 'user_abc12345',
  business_name: 'Test Shop',
  is_dev_mode: false,
  coa_template: 'standard',
};

const renderLogin = (onSuccess: ReturnType<typeof vi.fn>) =>
  render(
    <ProfileLoginScreen
      isOpen
      profile={profile}
      onClose={vi.fn()}
      onSuccess={onSuccess}
      onForgotPassword={vi.fn()}
    />
  );

const fillPassword = (value: string) =>
  fireEvent.change(screen.getByPlaceholderText('رمز عبور'), { target: { value } });

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'ورود' }));

describe('ProfileLoginScreen integration', () => {
  beforeEach(() => {
    verifyLoginMock.mockReset();
  });

  it('logs in with the correct password and passes the profile to onSuccess', async () => {
    verifyLoginMock.mockResolvedValue({ profile, token: 'token' });
    const onSuccess = vi.fn();
    renderLogin(onSuccess);

    fillPassword('Password123!');
    submit();

    await waitFor(() => expect(onSuccess).toHaveBeenCalledWith(profile));
    expect(verifyLoginMock).toHaveBeenCalledWith('user_abc12345', 'Password123!');
  });

  it('shows a generic error and does not call onSuccess for a wrong password', async () => {
    verifyLoginMock.mockRejectedValue(new Error('نام کاربری یا رمز عبور اشتباه است'));
    const onSuccess = vi.fn();
    renderLogin(onSuccess);

    fillPassword('WrongPassword!');
    submit();

    await waitFor(() => expect(screen.getByText(/رمز عبور نادرست است/)).toBeInTheDocument());
    expect(onSuccess).not.toHaveBeenCalled();
    expect(verifyLoginMock).toHaveBeenCalledWith('user_abc12345', 'WrongPassword!');
  });
});
