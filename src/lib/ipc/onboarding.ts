import { invoke } from './invoke';

export interface OnboardingProfile {
  id: string;
  username: string;
  business_name: string;
  currency: string;
  fiscal_year_start: string;
  coa_template: string;
  modules: string[];
  is_dev_mode: boolean;
  avatar_url?: string;
}

export function listProfiles(showDevBubble?: boolean): Promise<OnboardingProfile[]> {
  return invoke<OnboardingProfile[]>('onboarding_list_profiles', {
    show_dev_bubble: showDevBubble,
  });
}

export function getProfile(profileId?: string): Promise<OnboardingProfile | null> {
  return invoke<OnboardingProfile | null>('onboarding_get_profile', { profile_id: profileId });
}

// Re-export auth functions
export { verifyLogin, devLogin, verifySecurityAnswers, resetPassword } from './onboarding-auth';
