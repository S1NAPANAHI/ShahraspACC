import { useCallback, useEffect, useRef, useState } from 'react';
import { useProfileStore } from '@/stores/profileStore';
import { getProfile } from '@/lib/ipc/onboarding';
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

const MODULE_SAVE_ERROR = 'خطا در فعال‌سازی ماژول‌ها. لطفاً دوباره تلاش کنید.';

interface Props {
  profile: OnboardingProfile;
}

export default function ModuleTogglesSection({ profile }: Props) {
  const [enabled, setEnabled] = useState<string[]>(profile.modules ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const enabledRef = useRef<string[]>(profile.modules ?? []);
  const savedRef = useRef<string[]>(profile.modules ?? []);
  const queueRef = useRef<string[] | null>(null);
  const savingRef = useRef(false);

  // Resync when the parent switches profiles or persists a newer profile.
  useEffect(() => {
    savedRef.current = profile.modules ?? [];
    if (savingRef.current) return;
    enabledRef.current = profile.modules ?? [];
    setEnabled(profile.modules ?? []);
    setError('');
  }, [profile.id, profile.modules]);

  const applyEnabled = useCallback((next: string[]) => {
    enabledRef.current = next;
    setEnabled(next);
  }, []);

  const persist = useCallback(
    async (next: string[]) => {
      savingRef.current = true;
      setSaving(true);
      setError('');
      try {
        await setProfileModules(profile.id, next);
        let applied = next;
        try {
          const refreshed = await getProfile(profile.id);
          if (refreshed) {
            applied = refreshed.modules ?? next;
            useProfileStore.getState().setProfile(refreshed);
          } else {
            useProfileStore.getState().setProfile({ ...profile, modules: next });
          }
        } catch {
          // The module write succeeded; a failed refresh must not roll it back.
          useProfileStore.getState().setProfile({ ...profile, modules: next });
        }
        savedRef.current = applied;
        applyEnabled(applied);
      } catch (e) {
        // Raw IPC errors are logged for diagnosis; the UI shows a clean Persian message.
        console.error('set_profile_modules failed:', e);
        applyEnabled(savedRef.current);
        setError(MODULE_SAVE_ERROR);
      } finally {
        savingRef.current = false;
        setSaving(false);
        const queued = queueRef.current;
        queueRef.current = null;
        if (queued) void persist(queued);
      }
    },
    [profile.id, profile, applyEnabled]
  );

  const toggle = useCallback(
    (key: string) => {
      const current = enabledRef.current;
      const next = current.includes(key)
        ? current.filter(k => k !== key)
        : [...current, key];
      applyEnabled(next);
      if (savingRef.current) {
        // Coalesce rapid toggles into the latest full list; the in-flight request
        // still owns the network until it settles.
        queueRef.current = next;
        return;
      }
      void persist(next);
    },
    [applyEnabled, persist]
  );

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
      aria-hidden="true"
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
            {toggleSwitch(enabled.includes(m.key))}
            <input
              type="checkbox"
              role="switch"
              aria-label={m.label}
              checked={enabled.includes(m.key)}
              onChange={() => toggle(m.key)}
              className="sr-only"
            />
          </label>
        ))}
      </div>
      {error ? (
        <p role="alert" style={{ color: commonConstants.RED_TEXT, fontSize: '13px' }}>
          {error}
        </p>
      ) : (
        <p style={{ color: commonConstants.MUTED, fontSize: '12px' }}>
          {saving ? 'در حال ذخیره…' : 'تغییرات به‌صورت خودکار ذخیره می‌شوند'}
        </p>
      )}
    </div>
  );
}