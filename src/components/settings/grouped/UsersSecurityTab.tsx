import type { OnboardingProfile } from '@/lib/ipc/onboarding';
import UsersSection from '@/components/settings/UsersSection';
import SecuritySection from '@/components/settings/SecuritySection';
import SecurityStatusCard from '@/components/settings/SecurityStatusCard';

const CARD_STYLE: React.CSSProperties = {
  background: '#2D2D2D',
  border: 'none',
  borderRadius: '16px',
  padding: '22px 24px',
  boxShadow: '0 1px 2px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.18)',
};

const CONTAINER_STYLE: React.CSSProperties = {
  maxWidth: 960,
  marginInline: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  padding: 24,
};

export interface UsersSecurityTabProps {
  profile: OnboardingProfile;
}

export default function UsersSecurityTab({ profile }: UsersSecurityTabProps) {
  return (
    <div style={CONTAINER_STYLE}>
      <div style={CARD_STYLE}>
        <UsersSection profile={profile} />
      </div>
      <div style={CARD_STYLE}>
        <SecuritySection userId={profile.id} />
      </div>
      <SecurityStatusCard />
    </div>
  );
}