import { useCallback, useEffect, useState } from 'react';
import { useProfileStore } from '@/stores/profileStore';
import { avatarStorage } from '@/lib/ipc/onboarding-auth';
import ProfileCard from '@/components/settings/ProfileCard';
import BusinessInfoSection from '@/components/settings/BusinessInfoSection';
import ModuleTogglesSection from '@/components/settings/ModuleTogglesSection';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';

interface AccountBusinessTabProps {
  profile: OnboardingProfile;
}

export default function AccountBusinessTab({ profile }: AccountBusinessTabProps) {
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (profile?.id) {
      const persisted = avatarStorage.get(profile.id);
      setAvatarUrl(persisted ?? profile.avatar_url ?? undefined);
    }
  }, [profile?.id, profile?.avatar_url]);

  const handleAvatarSelect = useCallback(
    async (url: string) => {
      setAvatarUrl(url);
      if (profile?.id) {
        await avatarStorage.set(profile.id, url);
        void useProfileStore.getState().setProfile({ ...profile, avatar_url: url });
      }
    },
    [profile?.id, profile]
  );

  return (
    <div className="flex flex-col gap-6 p-6">
      <ProfileCard profile={profile} avatarUrl={avatarUrl} onAvatarSelect={handleAvatarSelect} />
      <BusinessInfoSection profile={profile} />
      <div style={{ background: '#2D2D2D', borderRadius: '14px', padding: '24px' }}>
        <ModuleTogglesSection profile={profile} />
      </div>
    </div>
  );
}
