import { Link } from 'react-router-dom';
import { CheckIcon, CircleIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Onboarding checklist (loaded-empty state): live check state derived from
 * store counts. Rendered inside the dashboard chrome — never replaces it.
 */
export default function OnboardingCard({
  accountsCount,
  entriesCount,
  invoicesCount,
  visible,
}: {
  accountsCount: number;
  entriesCount: number;
  invoicesCount: number;
  visible: (path: string) => boolean;
}) {
  const steps: Array<{
    label: string;
    done: boolean;
    to: string;
    cta: string;
    show: boolean;
  }> = [
    {
      label: 'ساخت حساب در دفتر کل',
      done: accountsCount > 0,
      to: '/chart-of-accounts',
      cta: 'مشاهده حساب‌ها',
      show: true,
    },
    {
      label: 'ثبت مانده افتتاحیه',
      done: entriesCount > 0,
      to: '/opening-balances',
      cta: 'ثبت مانده افتتاحیه',
      show: visible('/new'),
    },
    {
      label: 'ثبت اولین سند',
      done: entriesCount > 0,
      to: '/new',
      cta: 'ثبت سند',
      show: visible('/new'),
    },
    {
      label: 'صدور اولین فاکتور',
      done: invoicesCount > 0,
      to: '/invoices/new',
      cta: 'فاکتور جدید',
      show: visible('/invoices/new'),
    },
  ];

  return (
    <div className="mb-6 bg-surface-alt rounded-xl p-5">
      <h3 className="mb-1 text-base font-semibold text-text-primary">به SHAHRASP خوش آمدید</h3>
      <p className="mb-4 text-sm text-text-secondary">برای شروع این چهار قدم را انجام دهید:</p>
      <ol className="flex flex-col gap-3">
        {steps
          .filter(s => s.show)
          .map(step => (
            <li key={step.label} className="flex items-center gap-3">
              {step.done ? (
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100"
                  aria-hidden="true"
                >
                  <CheckIcon className="text-primary-700 size-3.5" />
                </span>
              ) : (
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-text-secondary"
                  aria-hidden="true"
                >
                  <CircleIcon className="size-3" />
                </span>
              )}
              <span
                className={`text-sm truncate ${step.done ? 'text-text-secondary line-through' : 'text-text-primary'}`}
              >
                {step.label}
              </span>
              <span className="flex-1" />
              {!step.done && (
                <Button variant="outline" size="sm" render={<Link to={step.to} />}>
                  {step.cta}
                </Button>
              )}
            </li>
          ))}
      </ol>
    </div>
  );
}
