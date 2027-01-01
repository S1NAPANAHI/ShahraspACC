export type SortBy = 'date' | 'category' | 'description' | 'amount' | 'status';
export type ExpenseStatusFilter = 'all' | 'draft' | 'posted' | 'reversed' | 'voided';

export const STATUS_CONFIG = {
  draft: { label: 'پیش‌نویس', bg: 'rgba(161, 161, 161, 0.12)', text: '#A1A1AA' },
  posted: { label: 'ثبت‌شده', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  reversed: { label: 'برگشت شده', bg: 'rgba(239, 68, 68, 0.12)', text: '#EF4444' },
  voided: { label: 'لغو شده', bg: 'rgba(161, 161, 161, 0.12)', text: '#A1A1AA' },
} as const;
