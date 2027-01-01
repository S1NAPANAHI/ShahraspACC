import { useState } from 'react';
import type { StatusTone } from './StatusBadge';

export interface ChartDatum {
  label: string;
  value: number;
  tone?: StatusTone;
}

export interface ChartCardProps {
  title: string;
  data: ChartDatum[];
  legend?: boolean;
  className?: string;
}

const TONE_VAR: Record<StatusTone, string> = {
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  danger: 'var(--color-error)',
  info: 'var(--color-info)',
  muted: 'var(--color-muted)',
};

export default function ChartCard({ title, data, legend = true, className }: ChartCardProps) {
  const [showTable, setShowTable] = useState(false);
  const max = Math.max(1, ...data.map(d => Math.abs(d.value)));
  return (
    <section
      className={['flex flex-col gap-3 p-4 border', className ?? ''].filter(Boolean).join(' ')}
      style={{
        background: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <header className="flex items-center justify-between gap-2">
        <h3 className="text-base font-medium" style={{ color: 'var(--color-ink)' }}>
          {title}
        </h3>
        <button
          type="button"
          className="text-xs underline"
          style={{ color: 'var(--color-muted)' }}
          onClick={() => setShowTable(v => !v)}
          aria-expanded={showTable}
        >
          {showTable ? 'نمایش نمودار' : 'جدول داده'}
        </button>
      </header>

      {showTable ? (
        <table className="w-full text-sm" style={{ color: 'var(--color-ink)' }}>
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr>
              <th scope="col" className="text-start">
                برچسب
              </th>
              <th scope="col" className="text-end">
                مقدار
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map(d => (
              <tr key={d.label}>
                <td className="text-start">{d.label}</td>
                <td className="text-end money" dir="ltr">
                  {d.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div
          className="flex items-end gap-2 h-40"
          role="img"
          aria-label={`${title} — نمودار میل‌های`}
        >
          {data.map(d => (
            <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
              <div
                style={{
                  width: '100%',
                  height: `${(Math.abs(d.value) / max) * 100}%`,
                  minHeight: '2px',
                  background: TONE_VAR[d.tone ?? 'info'],
                  borderRadius: 'var(--radius-sm)',
                }}
              />
              <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                {d.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {legend ? (
        <ul className="flex flex-wrap gap-3 text-xs" style={{ color: 'var(--color-muted)' }}>
          <li className="flex items-center gap-1">
            <span
              aria-hidden="true"
              style={{ width: '0.75rem', height: '0.75rem', background: 'var(--color-info)' }}
            />
            مقدار
          </li>
        </ul>
      ) : null}
    </section>
  );
}
