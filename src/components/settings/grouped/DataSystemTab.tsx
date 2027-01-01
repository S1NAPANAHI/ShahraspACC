import type { OnboardingProfile } from '@/lib/ipc/onboarding';
import BackupRestoreSection from '@/components/settings/BackupRestoreSection';
import NotificationsSection from '@/components/settings/NotificationsSection';
import SyncSection from '@/components/settings/SyncSection';
import AboutSection from '@/components/settings/AboutSection';

interface DataSystemTabProps {
  profile: OnboardingProfile;
}

const SECTION_CARD = 'settings-card border p-0 flex flex-col gap-0';

export default function DataSystemTab({ profile }: DataSystemTabProps) {
  return (
    <div className="settings-container max-w-[960px] mx-auto flex flex-col gap-16 p-6">
      <div className={SECTION_CARD}>
        <BackupRestoreSection />
      </div>
      <div className={SECTION_CARD}>
        <NotificationsSection profile={profile} />
      </div>
      <div className={SECTION_CARD}>
        <SyncSection />
      </div>
      <div className={SECTION_CARD}>
        <AboutSection />
      </div>
    </div>
  );
}
