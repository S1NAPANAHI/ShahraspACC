export type SortBy =
  'name' | 'type' | 'email' | 'phone' | 'receivable_balance' | 'payable_balance' | 'status';

export const contactTypeLabel = (t: string) => {
  switch (t) {
    case 'customer':
      return 'مشتری';
    case 'supplier':
      return 'تأمین‌کننده';
    case 'both':
      return 'هم‌اثری';
    default:
      return t;
  }
};

export const TYPE_CONFIG = {
  customer: { label: 'مشتری', bg: 'rgba(99, 102, 241, 0.12)', text: '#818CF8' },
  supplier: { label: 'تأمین‌کننده', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  both: { label: 'هم‌اثری', bg: 'rgba(245, 158, 11, 0.12)', text: '#F59E0B' },
} as const;

export const typeFor = (type: string) => {
  const key = type as keyof typeof TYPE_CONFIG;
  return TYPE_CONFIG[key] ?? TYPE_CONFIG.customer;
};
