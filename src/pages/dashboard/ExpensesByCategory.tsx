import { Link } from 'react-router-dom';
import MoneyText from '@/components/ui/MoneyText';
import { DEFAULT_EXPENSE_CATEGORIES } from '@/stores/expenseStore';
import type { DashboardMetrics } from './metrics';

/** Top expense categories for the current Jalali month (posted, primary currency). */
export default function ExpensesByCategory({
  metrics,
  exponent,
  currency,
}: {
  metrics: DashboardMetrics;
  exponent: number;
  currency: string;
}) {
  const items = metrics.expensesByCategory;
  const max = Math.max(1, ...items.map(i => i.totalMinor));
  const labelFor = (value: string) =>
    DEFAULT_EXPENSE_CATEGORIES.find(c => c.value === value)?.label ?? value;

  return (
    <div className="rounded-lg p-4 bg-surface-alt min-h-[450px]">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-semibold text-text-primary">هزینه‌های این ماه</h3>
        <Link to="/expenses" className="text-sm text-text-link">
          مشاهده همه
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-text-secondary">
          هزینه‌ای در ماه جاری ثبت نشده است
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map(item => (
            <li key={item.category} className="text-sm py-2">
              <div className="mb-0.5 flex items-center justify-between gap-2">
                <span>{labelFor(item.category)}</span>
                <MoneyText minor={item.totalMinor} exponent={exponent} unit={currency} />
              </div>
              <div className="h-1.5 w-full rounded-full bg-surface-hover" role="presentation">
                <div
                  className="h-1.5 rounded-full bg-success-500"
                  style={{
                    width: `${Math.max(4, Math.round((item.totalMinor / max) * 100))}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
