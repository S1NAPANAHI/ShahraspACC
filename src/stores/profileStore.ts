import { create } from 'zustand';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';

interface ProfileState {
  profile: OnboardingProfile | null;
  setProfile: (profile: OnboardingProfile | null) => void;
  clearProfile: () => void;
}

export const useProfileStore = create<ProfileState>(set => ({
  profile: null,
  setProfile: profile => set({ profile }),
  clearProfile: () => set({ profile: null }),
}));
