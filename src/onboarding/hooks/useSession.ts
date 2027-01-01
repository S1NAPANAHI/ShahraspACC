import { useState, useCallback, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';

interface UserProfile {
  id: string;
  username: string;
  businessName: string;
  currency: 'RIAL' | 'TOMAN';
  fiscalYearStart: string;
  coaTemplate: string;
  modules: string[];
  isDevMode: boolean;
}

export function useSession() {
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    const stored = localStorage.getItem('user_profile');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(false);

  const start = useCallback(async () => {
    // No-op for simplified onboarding; session is localStorage-based
    const token = localStorage.getItem('user_token');
    const devMode = localStorage.getItem('dev_mode');
    const storedProfile = localStorage.getItem('user_profile');

    if ((token || devMode === 'true') && storedProfile) {
      try {
        const parsed = JSON.parse(storedProfile);
        setProfile(parsed);
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch fresh profile from backend
      const profileData: any = await invoke('onboarding_get_profile');
      const parsed: UserProfile = {
        id: profileData.id,
        username: profileData.username,
        businessName: profileData.business_name,
        currency: profileData.currency,
        fiscalYearStart: profileData.fiscal_year_start,
        coaTemplate: profileData.coa_template,
        modules: profileData.modules || [],
        isDevMode: profileData.is_dev_mode || false,
      };
      setProfile(parsed);
      localStorage.setItem('user_profile', JSON.stringify(parsed));
    } catch {
      // Ignore errors; keep localStorage profile
    }
    setLoading(false);
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem('onboarding_completed');
    localStorage.removeItem('dev_mode');
    localStorage.removeItem('user_token');
    localStorage.removeItem('user_profile');
    setProfile(null);
  }, []);

  // Get onboarding progress step (1-3) based on localStorage
  const getOnboardingStep = useCallback((): 1 | 2 | 3 | 4 => {
    const completed = localStorage.getItem('onboarding_completed');
    const devMode = localStorage.getItem('dev_mode');
    const userToken = localStorage.getItem('user_token');
    const businessInfo = localStorage.getItem('onboarding_business_info');
    const financialSettings = localStorage.getItem('onboarding_financial_settings');

    if (completed === 'true' && (userToken || devMode === 'true')) {
      return 4; // Completed
    }
    if (financialSettings) {
      return 3; // Create user step
    }
    if (businessInfo) {
      return 2; // Financial settings step
    }
    return 1; // Business info step
  }, []);

  // Initialize on mount
  useEffect(() => {
    start();
  }, [start]);

  return { profile, loading, start, refresh, reset, getOnboardingStep };
}
