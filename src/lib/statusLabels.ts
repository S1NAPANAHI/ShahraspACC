import type { StatusTone } from '@/components/ui/StatusBadge';

export function invoiceStatusLabel(status: string): string {
  switch (status) {
    case 'draft':
      return 'پیش‌نویس';
    case 'sent':
      return 'ارسال‌شده';
    case 'paid':
      return 'پرداخت‌شده';
    case 'cancelled':
      return 'لغوشده';
    default:
      return status;
  }
}

export function invoiceStatusTone(status: string): StatusTone {
  switch (status) {
    case 'paid':
      return 'success';
    case 'sent':
      return 'info';
    case 'cancelled':
      return 'danger';
    default:
      return 'muted';
  }
}

export function entryStatusLabel(status: string): string {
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
}

export function entryStatusTone(status: string): StatusTone {
  switch (status) {
    case 'posted':
      return 'success';
    case 'reversed':
      return 'warning';
    default:
      return 'muted';
  }
}

export function contactTypeLabel(type: string): string {
  switch (type) {
    case 'customer':
      return 'مشتری';
    case 'supplier':
      return 'تأمین‌کننده';
    case 'both':
      return 'مشتری و تأمین‌کننده';
    default:
      return type;
  }
}
