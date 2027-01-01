import { describe, expect, it } from 'vitest';
import {
  getErrorMessage,
  getOnboardingErrorMessage,
  isDuplicateUsernameError,
  isTauriContractError,
} from './errors';

describe('getErrorMessage', () => {
  it('returns a plain string rejection unchanged', () => {
    expect(getErrorMessage('UNIQUE constraint failed: users.username')).toBe(
      'UNIQUE constraint failed: users.username'
    );
  });

  it('returns an Error message', () => {
    expect(getErrorMessage(new Error('database error: locked'))).toBe('database error: locked');
  });

  it('returns the message from an AppError-style payload', () => {
    expect(getErrorMessage({ code: 'DB_ERROR', message: 'database error: locked' })).toBe(
      'database error: locked'
    );
  });

  it('falls back to the stable code when only a code is present', () => {
    expect(getErrorMessage({ code: 'DB_ERROR' })).toBe('خطای فنی (کد: DB_ERROR)');
  });

  it('extracts the message when Tauri serializes an AppError as a JSON string', () => {
    expect(getErrorMessage('{"code":"DB_ERROR","message":"database error: locked"}')).toBe(
      'database error: locked'
    );
  });

  it('does not render the string "undefined" for unknown rejections', () => {
    expect(getErrorMessage(undefined)).toBe('خطای نامشخص؛ لطفاً دوباره تلاش کنید.');
    expect(getErrorMessage(null)).toBe('خطای نامشخص؛ لطفاً دوباره تلاش کنید.');
    expect(getErrorMessage({})).toBe('خطای نامشخص؛ لطفاً دوباره تلاش کنید.');
  });
});

describe('isTauriContractError / getOnboardingErrorMessage', () => {
  it('detects a missing required Tauri command key', () => {
    const error =
      'invalid args "businessName" for command onboarding_complete_setup: command onboarding_complete_setup missing required key businessName';

    expect(isTauriContractError(error)).toBe(true);
    expect(getOnboardingErrorMessage(error)).toBe(
      'مشکلی در ارسال اطلاعات پروفایل پیش آمد. لطفاً دوباره تلاش کنید.'
    );
    expect(getOnboardingErrorMessage(error)).not.toContain('missing required key');
  });

  it('does not misclassify backend or duplicate-username errors', () => {
    expect(
      isTauriContractError({ code: 'invalid_input', message: 'Username already exists' })
    ).toBe(false);
    expect(isTauriContractError('database error: disk I/O error')).toBe(false);
    expect(getOnboardingErrorMessage('database error: disk I/O error')).toBe(
      'database error: disk I/O error'
    );
  });
});

describe('isDuplicateUsernameError', () => {
  it('detects the friendly backend message', () => {
    expect(
      isDuplicateUsernameError({ code: 'invalid_input', message: 'Username already exists' })
    ).toBe(true);
  });

  it('detects SQLite raw constraint text from a string rejection', () => {
    expect(isDuplicateUsernameError('UNIQUE constraint failed: users.username')).toBe(true);
  });

  it('ignores unrelated errors', () => {
    expect(isDuplicateUsernameError(new Error('database error: locked'))).toBe(false);
    expect(isDuplicateUsernameError('network error')).toBe(false);
    expect(isDuplicateUsernameError('no such column: users.username')).toBe(false);
  });
});
