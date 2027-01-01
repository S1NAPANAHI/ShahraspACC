import { useNavigate } from 'react-router-dom';
import type { DatabaseInfo } from '@/lib/ipc/settings';
import { type ReadOnlyRow, toFaDigits } from './ReadOnlySection';
import { Button } from '@/components/ui/button';

interface DatabaseSectionProps {
  dbInfo: DatabaseInfo | null;
  coaTemplate: string;
}

export default function DatabaseSection({ dbInfo, coaTemplate }: DatabaseSectionProps) {
  const navigate = useNavigate();
  const accountCount = dbInfo?.record_counts.accounts ?? null;

  const accountValue: React.ReactNode =
    accountCount === null ? (
      <span style={{ color: 'var(--color-text-secondary)' }}>در حال بارگذاری</span>
    ) : (
      <span dir="ltr">{toFaDigits(accountCount)}</span>
    );

  const rows: ReadOnlyRow[] = [
    {
      label: 'قالب دفتر کل',
      value: coaTemplate,
      status: <span className="text-text-secondary">ثبت‌شده</span>,
    },
    {
      label: 'تعداد حساب‌ها',
      value: accountValue,
      status: <span className="text-text-secondary">فعال</span>,
    },
  ];

  return (
    <section id="settings-accounts" dir="rtl">
      <div className="space-y-3">
      <dl className="grid grid-cols-1 gap-y-3.5 divide-y divide-white/5">
        {rows.map(row => (
          <div
            key={row.label}
            className="pt-3.5 pb-3.5 grid grid-cols-1 gap-y-1.5 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-4 lg:gap-y-0 lg:items-center"
          >
            <dt
              className="text-sm lg:text-base text-start"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {row.label}
            </dt>
            <dd
              dir="ltr"
              className="text-sm lg:text-base font-medium text-end"
              style={{ color: 'var(--color-text-primary)' }}
            >
              <div className="flex flex-col lg:flex-row items-end lg:items-center gap-2 lg:gap-4">
                {row.value}
                {row.status && (
                  <span
                    className="shrink-0 text-xs text-start"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {row.status}
                  </span>
                )}
              </div>
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-2 flex-col lg:flex-row lg:items-end">
        <Button onClick={() => navigate('/chart-of-accounts')} className="text-xs shrink-0">
          دیدن حسابها
        </Button>
        {dbInfo === null && (
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            اطلاعات پایگاه داده در حال بارگذاری است
          </p>
        )}
      </div>
      </div>
    </section>
  );
}
