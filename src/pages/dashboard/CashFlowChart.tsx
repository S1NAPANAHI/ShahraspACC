import { useState } from 'react';
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMoneyPlain } from '@/lib/formatMoney';
import MoneyText from '@/components/ui/MoneyText';
import type { MonthlyPoint } from './metrics';

/**
 * Net cash flow trend over the last 6 Jalali months: a single monotone
 * area series (S-033, D-047). Token colors, data-table a11y toggle
 * mirroring ChartCard. Time axis stays LTR (oldest→newest), matching
 * Xero/Akaunting convention; labels are Persian month names.
 */

function compactTick(value: number, exponent: number): string {
  const major = value / 10 ** exponent;
  const abs = Math.abs(major);
  const fmt = (n: number) => new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(n);
  if (abs >= 1_000_000) return `${fmt(major / 1_000_000)} م`;
  if (abs >= 1_000) return `${fmt(major / 1_000)} ه`;
  return fmt(major);
}

interface Props {
  data: MonthlyPoint[];
  exponent: number;
  currency: string;
}

export default function CashFlowChart({ data, exponent, currency }: Props) {
  const [showTable, setShowTable] = useState(false);

  return (
    <section aria-label="نمودار جریان نقد" className="mb-6 rounded-lg p-4 bg-surface-alt">
      <header className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-semibold text-text-primary">
          جریان نقد — ۶ ماه اخیر ({currency})
        </h3>
        <button
          type="button"
          className="text-xs underline text-text-secondary"
          onClick={() => setShowTable(v => !v)}
          aria-expanded={showTable}
        >
          {showTable ? 'نمایش نمودار' : 'جدول داده'}
        </button>
      </header>

      {showTable ? (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-surface-hover">
              <th className="p-2 text-start font-medium">ماه</th>
              <th className="p-2 text-end font-medium">درآمد</th>
              <th className="p-2 text-end font-medium">هزینه</th>
              <th className="p-2 text-end font-medium">خالص</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map(d => (
              <tr key={d.key}>
                <td className="border-t p-2">
                  {d.label}
                  {d.isCurrent ? ' (ماه جاری)' : ''}
                </td>
                <td className="border-t p-2 text-end">
                  <MoneyText minor={d.income} exponent={exponent} unit={currency} />
                </td>
                <td className="border-t p-2 text-end">
                  <MoneyText minor={d.expense} exponent={exponent} unit={currency} />
                </td>
                <td className="border-t p-2 text-end font-semibold">
                  <MoneyText minor={d.net} exponent={exponent} unit={currency} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 12 }}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
                axisLine={{ stroke: 'var(--color-border)' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => compactTick(v, exponent)}
                tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                axisLine={false}
                tickLine={false}
                width={72}
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                formatter={value => formatMoneyPlain(Number(value ?? 0), exponent)}
                contentStyle={{
                  background: 'var(--color-surface-alt)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text-primary)',
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="net"
                fill="var(--color-primary-100)"
                stroke="var(--color-primary-500)"
                strokeWidth={2}
                opacity={0.6}
                dot={{ r: 3, fill: 'var(--color-primary-500)', strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
