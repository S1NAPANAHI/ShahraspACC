export type SortBy = 'date' | 'description' | 'status' | 'total';
export type EntryStatusFilter = 'all' | 'draft' | 'posted' | 'reversed';

export const entryStatusLabel = (status: string): string => {
  switch (status) {
    case 'draft':
      return 'پیش‌نویس';
    case 'posted':
      return 'ثبت‌شده';
    case 'reversed':
      return 'برگشت‌خورده';
    default:
      return status;
  }
};

export const STATUS_CONFIG = {
  draft: { label: 'پیش‌نویس', bg: 'rgba(161, 161, 161, 0.12)', text: '#A1A1AA' },
  posted: { label: 'ثبت‌شده', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  reversed: { label: 'برگشت‌خورده', bg: 'rgba(245, 158, 11, 0.12)', text: '#F59E0B' },
} as const;

export const statusFor = (status: string) =>
  STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.draft;
