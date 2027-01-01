import { useEffect, useState } from 'react';
import { useProfileStore } from '@/stores/profileStore';
import { useFiscalPeriodStore } from '@/stores/fiscalPeriodStore';
import { FiscalPeriodList } from '@/components/fiscal-periods/FiscalPeriodList';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';

const inputStyle = {
  background: '#1A1A1A',
  border: '1px solid #3A3A3A',
  color: '#F2F2F2',
  borderRadius: '8px',
  padding: '8px 12px',
  fontSize: '13px',
  outline: 'none',
  transition: 'border-color 150ms, outline-color 150ms',
} as const;

const dateInputStyle = {
  ...inputStyle,
  width: '100%',
  height: '36px',
  textAlign: 'left',
  fontVariantNumeric: 'tabular-nums',
} as const;

const amberButtonStyle: React.CSSProperties = {
  background: '#E0A030',
  color: '#0B0C0E',
  height: '36px',
  padding: '0 16px',
  borderRadius: '8px',
  fontSize: '13px',
  fontWeight: '600',
  border: 'none',
  cursor: 'pointer',
  transition: 'background 150ms',
} as const;

const destructiveButtonStyle: React.CSSProperties = {
  background: 'rgba(239, 68, 68, 0.10)',
  color: '#F87171',
  border: `1px solid rgba(239, 68, 68, 0.30)`,
  borderRadius: '8px',
  padding: '0 16px',
  height: '36px',
  fontSize: '13px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'background 150ms, border-color 150ms',
} as const;

const CARD_STYLE: React.CSSProperties = {
  background: '#222222',
  border: '1px solid #333333',
  borderRadius: '12px',
  overflow: 'hidden',
};

const CARD_PAD: React.CSSProperties = { padding: '16px' };

export default function FiscalPeriodsPage() {
  const profile = useProfileStore(s => s.profile);
  const periods = useFiscalPeriodStore(s => s.periods);
  const current = useFiscalPeriodStore(s => s.current);
  const loading = useFiscalPeriodStore(s => s.loading);
  const error = useFiscalPeriodStore(s => s.error);
  const loadAll = useFiscalPeriodStore(s => s.loadAll);
  const loadCurrent = useFiscalPeriodStore(s => s.loadCurrent);
  const open = useFiscalPeriodStore(s => s.open);
  const close = useFiscalPeriodStore(s => s.close);
  const clearError = useFiscalPeriodStore(s => s.clearError);

  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [reason, setReason] = useState('');

  const profileId = profile?.id ?? '';

  useEffect(() => {
    if (profileId) {
      void loadAll({ profile_id: profileId });
      void loadCurrent({ profile_id: profileId });
    }
  }, [profileId, loadAll, loadCurrent]);

  const handleOpen = () => {
    open({ profile_id: profileId, start_date: start, end_date: end });
  };

  const handleClose = () => {
    close({ profile_id: profileId, reason });
  };

  return (
    <CommonPageShell>
      <PageHeader
        title="دوره‌های مالی"
        subtitle="مدیریت دوره‌های مالی و سال‌های مالی"
        ctaLabel="باز کردن دوره جدید"
        onAdd={handleOpen}
        secondaryActions={[]}
      />

      {error && (
        <div
          style={{
            ...CARD_STYLE,
            ...CARD_PAD,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <span style={{ color: '#F87171', fontSize: '13px' }}>{error}</span>
          <button
            type="button"
            onClick={clearError}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#F87171',
              cursor: 'pointer',
              fontSize: '16px',
              lineHeight: '1',
              padding: 0,
            }}
          >
            ×
          </button>
        </div>
      )}

      {current && (
        <div style={{ ...CARD_STYLE, ...CARD_PAD, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '16px' }}>
          <div style={{ color: '#F2F2F2', fontSize: '14px', fontWeight: '500' }}>
            دوره مالی جاری
          </div>
          <div
            dir="ltr"
            style={{
              color: '#9A9A9A',
              fontSize: '13px',
              fontVariantNumeric: 'tabular-nums',
              fontFamily: "'JetBrains Mono', Consolas, monospace",
              textAlign: 'right',
              whiteSpace: 'nowrap',
            }}
          >
            <span>{current.start_date}</span>
            <span style={{ color: '#9A9A9A', margin: '0 6px' }}>&ndash;</span>
            <span>{current.end_date}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div style={{ ...CARD_STYLE, ...CARD_PAD, display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ color: '#F2F2F2', fontSize: '15px', fontWeight: '600' }}>
            باز کردن دوره جدید
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div
              style={{
                color: '#9A9A9A',
                fontSize: '12px',
                fontWeight: '500',
                textAlign: 'right',
              }}
            >
              تاریخ شروع
            </div>
            <input
              type="date"
              dir="ltr"
              value={start}
              onChange={e => setStart(e.target.value)}
              style={dateInputStyle}
            />
            <div
              style={{
                color: '#9A9A9A',
                fontSize: '12px',
                fontWeight: '500',
                textAlign: 'right',
              }}
            >
              تاریخ پایان
            </div>
            <input
              type="date"
              dir="ltr"
              value={end}
              onChange={e => setEnd(e.target.value)}
              style={dateInputStyle}
            />
          </div>
          <button
            type="button"
            onClick={handleOpen}
            disabled={loading || !start || !end}
            style={amberButtonStyle}
          >
            باز کردن دوره جدید
          </button>
        </div>

        <div style={{ ...CARD_STYLE, ...CARD_PAD, display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ color: '#F2F2F2', fontSize: '15px', fontWeight: '600' }}>
            بستن دوره جاری
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div
              style={{
                color: '#9A9A9A',
                fontSize: '12px',
                fontWeight: '500',
                textAlign: 'right',
              }}
            >
              دلیل بستن دوره
            </div>
            <input
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="دلیل بستن دوره را وارد کنید"
              style={inputStyle}
            />
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading || !reason}
            style={destructiveButtonStyle}
          >
            بستن دوره
          </button>
        </div>
      </div>

      <div style={{ ...CARD_STYLE, ...CARD_PAD }}>
        <FiscalPeriodList periods={periods} />
      </div>
    </CommonPageShell>
  );
}
