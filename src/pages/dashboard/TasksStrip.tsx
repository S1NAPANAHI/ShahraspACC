import { Link } from 'react-router-dom';
import { AlertTriangleIcon } from 'lucide-react';
import MoneyText from '@/components/ui/MoneyText';
import type { DashboardMetrics } from './metrics';

/**
 * «نیازمند توجه» strip (Xero Tasks-widget pattern): overdue invoices,
 * invoices due within 7 days, draft entries awaiting posting.
 * Renders nothing when every count is zero.
 */
export default function TasksStrip({
  metrics,
  primaryCurrency,
  exponentFor,
}: {
  metrics: DashboardMetrics;
  primaryCurrency: string;
  exponentFor: (currency: string) => number;
}) {
  const overduePrimary = metrics.receivablesByCurrency[primaryCurrency]?.overdue ?? 0;
  const items: Array<{ key: string; text: React.ReactNode; to: string }> = [];

  if (metrics.overdueCount > 0) {
    items.push({
      key: 'overdue',
      to: '/invoices',
      text: (
        <>
          {metrics.overdueCount} فاکتور سررسیدگذشته
          {overduePrimary > 0 && (
            <>
              {' — '}
              <MoneyText
                minor={overduePrimary}
                exponent={exponentFor(primaryCurrency)}
                unit={primaryCurrency}
              />
            </>
          )}
        </>
      ),
    });
  }
  if (metrics.dueSoonCount > 0) {
    items.push({
      key: 'due-soon',
      to: '/invoices',
      text: <>{metrics.dueSoonCount} فاکتور در ۷ روز آینده سررسید می‌شود</>,
    });
  }
  if (metrics.draftEntriesCount > 0) {
    items.push({
      key: 'drafts',
      to: '/entries',
      text: <>{metrics.draftEntriesCount} سند پیش‌نویس در انتظار ثبت نهایی</>,
    });
  }

  if (items.length === 0) return null;

  return (
    <section
      aria-label="نیازمند توجه"
      className="mb-6 flex flex-col gap-3 rounded-xl p-6 bg-danger-50 text-text-primary shadow-md"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <AlertTriangleIcon className="size-4" aria-hidden="true" />
          نیازمند توجه
        </span>
        <Link
          to="/invoices"
          className="text-xs underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
        >
          مشاهده همه
        </Link>
      </div>
      <div className="flex flex-col gap-2">
        {items.map(item => (
          <Link
            key={item.key}
            to={item.to}
            className="text-sm underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
          >
            {item.text}
          </Link>
        ))}
      </div>
    </section>
  );
}
