import type { PeriodStatus } from '@/types/fiscalPeriod';

export const PERIOD_STATUS_CONFIG: Record<
  PeriodStatus,
  { label: string; bg: string; text: string }
> = {
  open: { label: 'باز', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  closed: { label: 'بسته', bg: 'rgba(245, 158, 11, 0.12)', text: '#F59E0B' },
  locked: { label: 'قفل‌شده', bg: 'rgba(239, 68, 68, 0.12)', text: '#EF4444' },
};
