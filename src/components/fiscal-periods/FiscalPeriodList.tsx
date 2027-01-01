import { useState } from 'react';
import type { FiscalPeriod } from '@/types/fiscalPeriod';
import { useFiscalPeriodStore } from '@/stores/fiscalPeriodStore';
import { FiscalPeriodStatusBadge } from './FiscalPeriodStatusBadge';
import DateText from '@/components/ui/DateText';
import commonConstants from '@/components/shell/commonConstants';

export function FiscalPeriodList({ periods }: { periods: FiscalPeriod[] }) {
  const reopen = useFiscalPeriodStore(s => s.reopen);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleReopen(p: FiscalPeriod) {
    setBusyId(p.id);
    setMessage(null);
    try {
      await reopen({ period_id: p.id });
      setMessage('دوره با موفقیت باز شد');
    } catch (err) {
      setMessage(String(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div
      style={{
        width: '100%',
        borderRadius: '12px',
        border: commonConstants.BORDER,
        background: commonConstants.SURFACE,
      }}
    >
      {message && (
        <div
          style={{
            padding: '10px 16px',
            borderBottom: commonConstants.BORDER,
            color: commonConstants.TEXT,
            fontSize: '13px',
            background: 'rgba(16, 185, 129, 0.08)',
          }}
        >
          {message}
        </div>
      )}
      <div style={{ borderTop: commonConstants.BORDER }}>
        {periods.map(p => (
          <div
            key={p.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              padding: '10px 16px',
              borderBottom:
                p.id !== periods[periods.length - 1]?.id ? commonConstants.BORDER : 'none',
            }}
          >
            {/* Right side (RTL): date range + closure note */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span
                dir="ltr"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: '500',
                  color: commonConstants.TEXT,
                  fontSize: '13px',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                <DateText value={p.start_date} longMonth />
                <span style={{ color: commonConstants.MUTED }}>&ndash;</span>
                <DateText value={p.end_date} longMonth />
              </span>
              {p.closed_at && (
                <span
                  dir="auto"
                  style={{
                    color: commonConstants.MUTED,
                    fontSize: '11px',
                  }}
                >
                  بسته‌شده در <DateText value={p.closed_at} longMonth />
                  {p.closed_reason ? ` — ${p.closed_reason}` : ''}
                </span>
              )}
            </div>
            {/* Left side: status badge + action */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiscalPeriodStatusBadge status={p.status} />
              {p.status === 'closed' && (
                <button
                  type="button"
                  onClick={() => void handleReopen(p)}
                  style={{
                    ...commonConstants.ghostBtn('#A1A1AA'),
                    fontSize: '11px',
                    padding: '4px 10px',
                    color: '#E4E4E7',
                    border: commonConstants.BORDER,
                    background: busyId === p.id ? commonConstants.HOVER : 'transparent',
                    cursor: busyId === p.id ? 'not-allowed' : 'pointer',
                  }}
                  disabled={busyId === p.id}
                >
                  {busyId === p.id ? 'در حال باز کردن...' : 'باز کردن'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
