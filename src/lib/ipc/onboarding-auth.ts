import { invoke } from './invoke';

import type { OnboardingProfile } from './onboarding';

export function verifyLogin(
  username: string,
  password: string
): Promise<{ profile: OnboardingProfile; token: string }> {
  return invoke('onboarding_verify_login', { username, password });
}

export function devLogin(businessName: string): Promise<{
  profile: OnboardingProfile;
  token: string;
}> {
  return invoke('onboarding_dev_login', { business_name: businessName });
}

export function verifySecurityAnswers(
  username: string,
  answers: Record<string, string>
): Promise<{ reset_token: string; user_id: string }> {
  return invoke('onboarding_verify_security_answers', { username, answers });
}

export function changePassword(
  user_id: string,
  current_password: string,
  new_password: string
): Promise<{ success: boolean }> {
  // `onboarding_change_password` takes a single struct parameter (`params`),
  // so the fields must be nested under that key.
  return invoke('onboarding_change_password', {
    params: { user_id, current_password, new_password },
  });
}

export function resetPassword(
  username: string,
  resetToken: string,
  newPassword: string
): Promise<{ success: boolean }> {
  return invoke('onboarding_reset_password', {
    username,
    reset_token: resetToken,
    new_password: newPassword,
  });
}

/** localStorage-backed avatar persistence, keyed by profile id. No Tauri command needed.
 *
 *  Uploaded images are converted to data URLs (`File` → `FileReader.readAsDataURL`) before
 *  persisting so they survive a page reload. `URL.createObjectURL` object URLs (`blob:`) die
 *  on reload; `avatarStorage.set` normalizes any `blob:` value to a data URL first.
 */
const avatarStorage = {
  async set(profileId: string, avatarUrl: string): Promise<void> {
    if (typeof window === 'undefined') return;
    let value = avatarUrl;
    try {
      if (avatarUrl.startsWith('blob:')) {
        const res = await fetch(avatarUrl);
        const blob = await res.blob();
        value = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('failed to read avatar image'));
          reader.readAsDataURL(blob);
        });
      }
      window.localStorage.setItem(`ledger_avatar_${profileId}`, value);
    } catch {
      // localStorage unavailable or conversion failed — best effort: store the original value
      try {
        window.localStorage.setItem(`ledger_avatar_${profileId}`, avatarUrl);
      } catch {
        // silently degrade
      }
    }
  },
  get(profileId: string): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(`ledger_avatar_${profileId}`);
    } catch {
      return null;
    }
  },
  clear(profileId: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(`ledger_avatar_${profileId}`);
    } catch {
      // localStorage unavailable — silently degrade
    }
  },
};

export { avatarStorage };

/** localStorage-backed settings persistence, keyed `ledger_setting_<key>`. No Tauri command needed.
 *
 *  Deprecated for settings: the SQLite `settings` table is the source of truth
 *  (see D-060) and reads/writes go through `getSetting`/`setSetting` Tauri commands.
 *  `settingsStorage` is retained only for possible non-settings localStorage use.
 */
const settingsStorage = {
  set<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(`ledger_setting_${key}`, JSON.stringify(value));
    } catch {
      // localStorage unavailable — silently degrade
    }
  },
  get<T>(key: string, defaultValue: T): T {
    if (typeof window === 'undefined') return defaultValue;
    try {
      const raw = window.localStorage.getItem(`ledger_setting_${key}`);
      return raw ? (JSON.parse(raw) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  clear(key: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(`ledger_setting_${key}`);
    } catch {
      // localStorage unavailable — silently degrade
    }
  },
};

export { settingsStorage };
