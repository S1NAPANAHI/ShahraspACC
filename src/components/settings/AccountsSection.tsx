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

interface AccountsSectionProps {
  profile: { id: string };
}

export default function AccountsSection({ profile }: AccountsSectionProps) {
  const defaultCash = useSetting('accounts:default_cash_account', profile.id, 'صندوق');

  const handleSave = useCallback(() => {
    defaultCash.save();
  }, [defaultCash]);

  const handleReset = useCallback(() => {
    defaultCash.reset();
  }, [defaultCash]);

  return (
    <section dir="rtl" id="settings-accounts">
      <div className="space-y-3">
        <div>
          <label htmlFor="acc-default-cash" style={LABEL_STYLE}>
            حساب پیش‌فرض نقدی
          </label>
          <input
            id="acc-default-cash"
            value={defaultCash.value}
            onChange={e => defaultCash.setValue(e.target.value)}
            placeholder="صندوق"
            style={CONTROL_STYLE}
          />
          <p style={HELPER_STYLE}>
            مرجع واقعی سرفصل‌ها در صفحه حساب‌ها و کدینگ حسابداری در نسخه بعد قابل
            تنظیم است.
          </p>
        </div>
      </div>
      <SectionSaveBar
        dirty={defaultCash.dirty}
        saved={defaultCash.saved}
        pending={defaultCash.pending}
        error={defaultCash.error}
        onSave={handleSave}
        onReset={handleReset}
      />
    </section>
  );
}