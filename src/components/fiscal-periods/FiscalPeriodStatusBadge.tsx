import { PERIOD_STATUS_CONFIG } from './constants';
import type { PeriodStatus } from '@/types/fiscalPeriod';

export function FiscalPeriodStatusBadge({ status }: { status: PeriodStatus }) {
  const cfg = PERIOD_STATUS_CONFIG[status];
  return (
    <span
      style={{
        display: 'inline-block',
        borderRadius: '6px',
        padding: '2px 8px',
        fontSize: '11px',
        fontWeight: '600',
        background: cfg.bg,
        color: cfg.text,
        whiteSpace: 'nowrap',
      }}
    >
      {cfg.label}
    </span>
  );
}
