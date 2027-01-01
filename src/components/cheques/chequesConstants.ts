export const STATUS_CONFIG = {
  issued: { label: 'صادرشده', bg: 'rgba(161, 161, 161, 0.12)', text: '#A1A1AA' },
  deposited: { label: 'واریز شده', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  cleared: { label: 'پاس شده', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  bounced: { label: 'برگشتی', bg: 'rgba(239, 68, 68, 0.12)', text: '#EF4444' },
  returned: { label: 'عادت شده', bg: 'rgba(161, 161, 161, 0.12)', text: '#A1A1AA' },
  voided: { label: 'لغو شده', bg: 'rgba(161, 161, 161, 0.12)', text: '#A1A1AA' },
} as const;
