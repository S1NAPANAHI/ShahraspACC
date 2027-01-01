import { invoke } from '@tauri-apps/api/core';
import { listProfiles, type OnboardingProfile } from '@/lib/ipc/onboarding';
import { isDuplicateUsernameError } from '../utils/errors';

export { getErrorMessage, isDuplicateUsernameError } from '../utils/errors';

export interface CreateProfileData {
  businessName: string;
  currency: 'RIAL' | 'TOMAN';
  coaTemplate: string;
  fiscalYearStart: string;
  password: string;
  confirmPassword: string;
  securityAnswers: Record<string, string>;
  username: string;
}

export function createOnboardingUsername(): string {
  return `user_${crypto.randomUUID().replace(/-/g, '').slice(0, 8)}`;
}

export function findProfileByUsername(
  profiles: OnboardingProfile[],
  username: string
): OnboardingProfile | null {
  return profiles.find(profile => profile.username === username) ?? null;
}

export async function createProfile(data: CreateProfileData): Promise<OnboardingProfile> {
  // Single atomic call: workspace + user + COA + sequence + fiscal period.
  // The username is stable across retries so a lost response can be recovered.
  try {
    // Tauri v2 exposes these Rust snake_case params as camelCase command args.
    // Sending snake_case here produced "missing required key businessName".
    return await invoke<OnboardingProfile>('onboarding_complete_setup', {
      businessName: data.businessName,
      currency: data.currency,
      fiscalYearStart: data.fiscalYearStart,
      coaTemplate: data.coaTemplate,
      username: data.username,
      password: data.password,
      securityAnswers: data.securityAnswers,
    });
  } catch (error) {
    if (!isDuplicateUsernameError(error)) throw error;
    const existing = findProfileByUsername(await listProfiles(false), data.username);
    if (existing) return existing;
    throw error;
  }
}
