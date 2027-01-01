import MoneyText from '@/components/ui/MoneyText';

interface CalendarSummaryBarProps {
  totals: { income: number; expense: number; net: number };
}

/**
 * Monthly income / expense / net summary. Amounts are minor units; IRR has
 * exponent 0 so values display as whole rials.
 */
export default function CalendarSummaryBar({ totals }: CalendarSummaryBarProps) {
  const { income, expense, net } = totals;
  return (
    <div dir="rtl" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className="p-3 rounded-lg border border-border bg-surface">
        <div className="text-xs font-medium text-text-secondary">دریافتی</div>
        <div className="flex items-end gap-1 mt-1">
          <MoneyText
            minor={income}
            exponent={0}
            unit="IRR"
            className="text-lg font-semibold text-green-400"
            tone="positive"
          />
        </div>
      </div>
      <div className="p-3 rounded-lg border border-border bg-surface">
        <div className="text-xs font-medium text-text-secondary">مصروفات</div>
        <div className="flex items-end gap-1 mt-1">
          <MoneyText
            minor={expense}
            exponent={0}
            unit="IRR"
            className="text-lg font-semibold text-red-400"
            tone="negative"
          />
        </div>
      </div>
      <div className="p-3 rounded-lg border border-border bg-surface">
        <div className="text-xs font-medium text-text-secondary">خالص</div>
        <div className="flex items-end gap-1 mt-1">
          <MoneyText
            minor={net}
            exponent={0}
            unit="IRR"
            className={`text-lg font-semibold ${net >= 0 ? 'text-blue-400' : 'text-red-400'}`}
            tone={net >= 0 ? 'positive' : 'negative'}
          />
        </div>
      </div>
    </div>
  );
}
