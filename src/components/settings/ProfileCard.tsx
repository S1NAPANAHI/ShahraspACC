import { useCallback, useState } from 'react';
import AvatarDial from '@/components/settings/AvatarDial';
import { SectionSaveBar } from '@/components/settings/SectionSaveBar';
import { useSetting } from '@/components/settings/useSetting';
import commonConstants from '@/components/shell/commonConstants';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';

const INPUT_STYLE: React.CSSProperties = {
  width: '100%',
  height: '42px',
  padding: '0 12px',
  background: '#1E1E1E',
  color: commonConstants.TEXT,
  border: `1px solid #323640`,
  borderRadius: '8px',
  fontSize: '14px',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  color: '#D4D4D8',
  fontSize: '13px',
  fontWeight: 500,
};

interface ProfileCardProps {
  profile: OnboardingProfile;
  avatarUrl: string | undefined;
  onAvatarSelect: (url: string) => void;
}

export default function ProfileCard({ profile, avatarUrl, onAvatarSelect }: ProfileCardProps) {
  const [previousAvatar, setPreviousAvatar] = useState<string | undefined>(avatarUrl);

  const displayName = useSetting('profile:display_name', profile.id, profile.business_name ?? 'کاربر');
  const email = useSetting('profile:email', profile.id, '');
  const phone = useSetting('profile:phone', profile.id, '');
  const fullName = useSetting('profile:full_name', profile.id, '');

  const handleSave = useCallback(() => {
    displayName.save();
    email.save();
    phone.save();
    fullName.save();
  }, [displayName, email, phone, fullName]);

  const handleReset = useCallback(() => {
    displayName.reset();
    email.reset();
    phone.reset();
    fullName.reset();
  }, [displayName, email, phone, fullName]);

  const handleAvatarSelect = useCallback(
    (url: string) => {
      setPreviousAvatar(avatarUrl);
      onAvatarSelect(url);
    },
    [avatarUrl, onAvatarSelect]
  );

  const handleDialRevert = useCallback(() => {
    onAvatarSelect(previousAvatar ?? '');
  }, [onAvatarSelect, previousAvatar]);

  const anyPending = displayName.pending || email.pending || phone.pending || fullName.pending;
  const anyError = displayName.error || email.error || phone.error || fullName.error;
  const anyDirty = displayName.dirty || email.dirty || phone.dirty || fullName.dirty;
  const anySaved = displayName.saved && email.saved && phone.saved && fullName.saved;

  return (
    <section
      dir="rtl"
      style={{
        background: '#2D2D2D',
        borderRadius: '14px',
        padding: '24px',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #2C3038' }}>
        <AvatarDial src={avatarUrl} onSelect={handleAvatarSelect} onRevert={handleDialRevert} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: commonConstants.TEXT, fontSize: '18px', fontWeight: 700 }}>
            {profile.business_name || 'کاربر'}
          </div>
          <div style={{ color: commonConstants.MUTED, fontSize: '13px', marginTop: '4px' }}>
            مدیر سیستم
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px 20px' }}>
        <div>
          <label style={LABEL_STYLE}>نام و نام خانوادگی</label>
          <input style={INPUT_STYLE} value={fullName.value} onChange={e => fullName.setValue(e.target.value)} />
        </div>
        <div>
          <label style={LABEL_STYLE}>نام نمایشی</label>
          <input style={INPUT_STYLE} value={displayName.value} onChange={e => displayName.setValue(e.target.value)} />
          <p style={{ color: commonConstants.MUTED, fontSize: '11px', marginTop: '4px' }}>نام نمایشی برای شناسایی در برنامه</p>
        </div>
        <div>
          <label style={LABEL_STYLE}>پست الکترونیک</label>
          <input type="email" style={INPUT_STYLE} value={email.value} onChange={e => email.setValue(e.target.value)} />
        </div>
        <div>
          <label style={LABEL_STYLE}>شماره موبایل</label>
          <input style={INPUT_STYLE} value={phone.value} onChange={e => phone.setValue(e.target.value)} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={LABEL_STYLE}>نام کاربری</label>
          <input style={{ ...INPUT_STYLE, opacity: 0.6, cursor: 'not-allowed' }} value={profile.username || '—'} readOnly />
          <p style={{ color: commonConstants.MUTED, fontSize: '11px', marginTop: '4px' }}>نام کاربری قابل تغییر نیست</p>
        </div>
      </div>

      <SectionSaveBar
        dirty={anyDirty}
        saved={anySaved}
        pending={anyPending}
        error={anyError}
        onSave={handleSave}
        onReset={handleReset}
      />
    </section>
  );
}
