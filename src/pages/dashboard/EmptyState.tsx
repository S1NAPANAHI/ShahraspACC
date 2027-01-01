import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  /** Illustration icon */
  icon: ReactNode;
  /** Main title */
  title: string;
  /** Description text */
  description: string;
  /** Primary action */
  action?: {
    label: string;
    to?: string;
    onClick?: () => void;
    variant?: 'default' | 'outline';
  };
  /** Secondary action */
  secondaryAction?: {
    label: string;
    to?: string;
    onClick?: () => void;
  };
  /** Additional illustration class */
  illustrationClass?: string;
  /** Container class */
  className?: string;
}

/**
 * Polished empty state component for dashboard sections.
 * Every empty state answers "why is this empty, and what do I do now."
 * Borderless surface with token classes; subtle stroke-based icon.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  illustrationClass,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 px-6 text-center bg-surface-alt rounded-xl',
        className
      )}
      role="status"
      aria-label={title}
    >
      <div
        className={cn(
          'inline-flex size-16 shrink-0 items-center justify-center rounded-full mb-4 bg-primary-100 text-primary-600',
          illustrationClass
        )}
        aria-hidden="true"
      >
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-text-primary mb-1">{title}</h3>
      <p className="text-sm text-text-secondary mb-6 max-w-sm">{description}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {action && (
          <Button
            variant={action.variant ?? 'default'}
            render={action.to ? <Link to={action.to} /> : undefined}
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        )}
        {secondaryAction && (
          <Button
            variant="ghost"
            size="sm"
            render={secondaryAction.to ? <Link to={secondaryAction.to} /> : undefined}
            onClick={secondaryAction.onClick}
          >
            {secondaryAction.label}
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * Pre-configured empty states for common dashboard scenarios.
 */
export const DashboardEmptyStates = {
  noAccounts: () => (
    <EmptyState
      icon={
        <svg
          className="size-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M10 4v16" />
          <path d="M14 4v16" />
          <path d="M6 8h.01" />
          <path d="M6 12h.01" />
          <path d="M6 16h.01" />
        </svg>
      }
      title="هنوز حسابی تعریف نشده"
      description="برای شروع، اولین حساب نقد یا بانکی خود را اضافه کنید."
      action={{ label: 'افزودن حساب', to: '/chart-of-accounts' }}
      secondaryAction={{ label: 'نمونه حساب‌ها', to: '/chart-of-accounts?template=true' }}
    />
  ),

  noInvoices: () => (
    <EmptyState
      icon={
        <svg
          className="size-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      }
      title="هیچ فاکتوری یافت نشد"
      description="فاکتور فروش یا خرید خود را ثبت کنید تا در اینجا نمایش داده شود."
      action={{ label: 'فاکتور جدید', to: '/invoices/new' }}
      secondaryAction={{ label: 'مشاهده همه', to: '/invoices' }}
    />
  ),

  noExpenses: () => (
    <EmptyState
      icon={
        <svg
          className="size-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <circle cx="8" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </svg>
      }
      title="مصروفی در ماه جاری ثبت نشده"
      description="هزینه‌های کسب‌وکار خود را ثبت کنید تا گزارش‌های دسته‌بندی شده را ببینید."
      action={{ label: 'مصروف جدید', to: '/expenses/new' }}
      secondaryAction={{ label: 'مشاهده همه', to: '/expenses' }}
    />
  ),

  noEntries: () => (
    <EmptyState
      icon={
        <svg
          className="size-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      }
      title="هیچ سندی یافت نشد"
      description="ثبت سند روزانه برای آغاز ثبت حسابداری ضروری است."
      action={{ label: 'ثبت سند جدید', to: '/new' }}
      secondaryAction={{ label: 'مشاهده اسناد', to: '/entries' }}
    />
  ),

  noReceivables: () => (
    <EmptyState
      icon={
        <svg
          className="size-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      }
      title="دریافتی باز وجود ندارد"
      description="هیچ فاکتور فروش باز یا سررسید گذشته‌ای وجود ندارد."
      secondaryAction={{ label: 'مشاهده فاکتورها', to: '/invoices' }}
    />
  ),

  noPayables: () => (
    <EmptyState
      icon={
        <svg
          className="size-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
          <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
          <line x1="18" y1="12" x2="18" y2="12" />
        </svg>
      }
      title="پرداختنی وجود ندارد"
      description="هیچ بدهی به تأمین‌کنندگان یا وام‌های باز وجود ندارد."
      secondaryAction={{ label: 'مشاهده حساب‌ها', to: '/chart-of-accounts' }}
    />
  ),
};
