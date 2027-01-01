import { useCallback } from 'react';
import { useSetting } from './useSetting';
import { SectionSaveBar } from './SectionSaveBar';

const CONTROL_STYLE: React.CSSProperties = {
  background: '#1E1E1E',
  color: '#F4F5F7',
  border: '1px solid transparent',
  borderRadius: '10px',
  paddingInline: '12px',
  height: '42px',
  fontSize: '14px',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
  textAlign: 'right',
  width: '100%',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  color: 'var(--fs-text-secondary)',
  fontSize: '13px',
  fontWeight: 500,
};

const HELPER_STYLE: React.CSSProperties = {
  margin: '8px 0 0',
  color: 'var(--fs-text-muted)',
  fontSize: '12px',
  lineHeight: 1.7,
};

const ROLE_BADGE_STYLE: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  background: 'rgba(245, 158, 11, 0.12)',
  color: '#F59E0B',
  borderRadius: 9999,
  padding: '4px 8px',
  fontSize: '11px',
  fontWeight: 600,
};

export default function UsersSection({ profile }: { profile: { id: string; username: string; business_name: string } }) {
  const displayName = useSetting(
    'users:display_name',
    profile.id,
    profile.business_name ?? profile.username
  );

  const handleSave = useCallback(() => {
    displayName.save();
  }, [displayName]);

  const handleReset = useCallback(() => {
    displayName.reset();
  }, [displayName]);

  return (
    <section dir="rtl" id="settings-users">
      <div className="space-y-3">
        <div>
          <label htmlFor="users-display" style={LABEL_STYLE}>
            نام نمایشی
          </label>
          <input
            id="users-display"
            value={displayName.value}
            onChange={e => displayName.setValue(e.target.value)}
            style={{ ...CONTROL_STYLE, textAlign: 'right' }}
          />
        </div>
        <div>
          <span style={LABEL_STYLE}>نقش و سطح دسترسی</span>
          <span style={ROLE_BADGE_STYLE}>مدیر سیستم</span>
          <p style={HELPER_STYLE}>
            نقش و سطح دسترسی توسط مدیر سیستم از پنل مدیریت پروفایل‌ها تعیین می‌شود.
          </p>
        </div>
      </div>
      <SectionSaveBar
        dirty={displayName.dirty}
        saved={displayName.saved}
        pending={displayName.pending}
        error={displayName.error}
        onSave={handleSave}
        onReset={handleReset}
      />
    </section>
  );
}