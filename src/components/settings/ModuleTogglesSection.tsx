import { useCallback, useState } from 'react';
import { useProfileStore } from '@/stores/profileStore';
import { setProfileModules } from '@/lib/ipc/profile';
import commonConstants from '@/components/shell/commonConstants';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';

const MODULES: { key: string; label: string }[] = [
  { key: 'chart_of_accounts', label: 'نمایه حساب‌ها' },
  { key: 'calendar', label: 'تقویم' },
  { key: 'fiscal_periods', label: 'دوره‌های مالی' },
  { key: 'entries', label: 'اسناد' },
  { key: 'trial', label: 'تراز آزمایشی' },
  { key: 'profit_loss', label: 'سود و زیان' },
  { key: 'balance_sheet', label: 'ترازنامه' },
  { key: 'general_ledger', label: 'دفتر کل' },
  { key: 'ar_ap_aging', label: 'ساختار بدهی/دریافتنی' },
  { key: 'cash_flow', label: 'جریان نقدی' },
  { key: 'invoices', label: 'فاکتورها' },
  { key: 'documents', label: 'مدارک' },
  { key: 'contacts', label: 'طرف حساب‌ها' },
  { key: 'expenses', label: 'هزینه‌ها' },
  { key: 'cheques', label: 'چک‌ها' },
  { key: 'products', label: 'محصولات و خدمات' },
];

interface Props {
  profile: OnboardingProfile;
}

export default function ModuleTogglesSection({ profile }: Props) {
  const [enabled, setEnabled] = useState<string[]>(profile.modules ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const toggle = useCallback((key: string) => {
    setEnabled(prev => (prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]));
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setError('');
    try {
      await setProfileModules(profile.id, enabled);
      useProfileStore.getState().setProfile({ ...profile, modules: enabled });
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }, [profile, enabled]);

  const itemStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    padding: '12px 14px',
    border: commonConstants.BORDER,
    borderRadius: '10px',
    background: '#1E1E1E',
    cursor: 'pointer',
  };

  const toggleSwitch = (on: boolean) => (
    <span
      style={{
        width: '40px',
        height: '22px',
        borderRadius: '11px',
        background: on ? commonConstants.AMBER : '#1E1E1E',
        position: 'relative',
        display: 'inline-block',
        transition: 'background 150ms',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: '3px',
          right: on ? '3px' : '21px',
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          background: '#fff',
          transition: 'right 150ms',
        }}
      />
    </span>
  );

  return (
    <div className="flex flex-col gap-4">
      <h3 style={{ color: commonConstants.TEXT, fontSize: '16px', fontWeight: 600, margin: 0 }}>
        ماژول‌های فعال
        <span style={{ color: commonConstants.MUTED, fontSize: '13px', fontWeight: 400, marginInlineStart: '8px' }}>
          {enabled.length} از {MODULES.length} ماژول فعال
        </span>
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
        {MODULES.map(m => (
          <label key={m.key} style={itemStyle}>
            <span style={{ color: commonConstants.TEXT, fontSize: '14px', fontWeight: 500 }}>{m.label}</span>
            <span onClick={() => toggle(m.key)}>{toggleSwitch(enabled.includes(m.key))}</span>
            <input
              type="checkbox"
              checked={enabled.includes(m.key)}
              onChange={() => toggle(m.key)}
              style={{ display: 'none' }}
            />
          </label>
        ))}
      </div>
      {error && <p style={{ color: commonConstants.RED_TEXT, fontSize: '13px' }}>خطا: {error}</p>}
      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        style={{
          ...commonConstants.amberBtnStyle,
          alignSelf: 'flex-start',
          opacity: saving ? 0.6 : 1,
        }}
      >
        {saving ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
      </button>
    </div>
  );
}
