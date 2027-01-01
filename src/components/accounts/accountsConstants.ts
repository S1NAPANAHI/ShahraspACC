export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';

export const accountTypeLabel = (t: string): string => {
  switch (t) {
    case 'asset':
      return 'دارایی';
    case 'liability':
      return 'بدهی';
    case 'equity':
      return 'حقوق مالکانه';
    case 'revenue':
      return 'درآمد';
    case 'expense':
      return 'هزینه';
    default:
      return t;
  }
};

export const TYPE_CONFIG = {
  asset: { label: 'دارایی', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  liability: { label: 'بدهی', bg: 'rgba(161, 161, 161, 0.12)', text: '#A1A1AA' },
  equity: { label: 'حقوق مالکانه', bg: 'rgba(99, 102, 241, 0.12)', text: '#818CF8' },
  revenue: { label: 'درآمد', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  expense: { label: 'هزینه', bg: 'rgba(245, 158, 11, 0.12)', text: '#F59E0B' },
} as const;

export const typeFor = (type: string) =>
  TYPE_CONFIG[type as keyof typeof TYPE_CONFIG] ?? TYPE_CONFIG.asset;
