import type { ReactNode } from 'react';
import MoneyText from './MoneyText';

export interface KpiCardProps {
  label: string;
  value: number;
  exponent: number;
  unit?: string;
  hint?: string;
  icon?: ReactNode;
  tone?: 'default' | 'positive' | 'negative';
  digits?: 'fa' | 'en';
  className?: string;
  /** Optional mini series rendered as an inline sparkline (S-034). */
  spark?: number[];
  /** Stretch the sparkline to the card width (wide cards, S-035). */
  sparkWide?: boolean;
  /** Solid delta pill replacing the muted hint line (S-035). */
  delta?: { text: string; direction: 'up' | 'down' | 'flat' } | null;
}

const SPARK_COLORS: Record<NonNullable<KpiCardProps['tone']>, string> = {
  default: 'var(--color-primary-400)',
  positive: 'var(--color-success-500)',
  negative: 'var(--color-danger-500)',
};

const DELTA_ARROWS = { up: '▲', down: '▼', flat: '●' } as const;

/** Tiny dependency-free sparkline; flat series renders a mid line. */
export function Sparkline({
  values,
  color,
  wide = false,
}: {
  values: number[];
  color: string;
  wide?: boolean;
}) {
  if (values.length < 2) return null;
  const w = 64;
  const h = 24;
  const pad = 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = pad + (i * (w - pad * 2)) / (values.length - 1);
      const y = h - pad - ((v - min) / range) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg
      width={wide ? undefined : w}
      height={wide ? undefined : h}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio={wide ? 'none' : undefined}
      aria-hidden="true"
      className={wide ? 'h-10 w-full' : 'shrink-0'}
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect={wide ? 'non-scaling-stroke' : undefined}
      />
    </svg>
  );
}

export default function KpiCard({
  label,
  value,
  exponent,
  unit,
  hint,
  icon,
  tone = 'default',
  digits = 'fa',
  className,
  spark,
  sparkWide = false,
  delta,
}: KpiCardProps) {
  return (
    <div
      className={['flex h-full flex-col gap-2 p-4 bg-surface-alt rounded-xl', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-text-secondary">{label}</span>
        {icon ? (
          <span aria-hidden="true" className="text-text-muted">
            {icon}
          </span>
        ) : null}
      </div>
      <div className="text-3xl font-bold tabular-nums">
        <MoneyText minor={value} exponent={exponent} tone={tone} unit={unit} digits={digits} />
      </div>
      {delta || hint || spark ? (
        <div className="mt-auto flex items-end justify-between gap-2">
          {delta ? (
            <span
              className={[
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
                delta.direction === 'up'
                  ? 'bg-success-50 text-success-500'
                  : delta.direction === 'down'
                    ? 'bg-danger-50 text-danger-500'
                    : 'bg-surface-hover text-text-muted',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span aria-hidden="true">{DELTA_ARROWS[delta.direction]}</span>
              {delta.text}
            </span>
          ) : hint ? (
            <span className="text-xs text-text-muted">{hint}</span>
          ) : (
            <span />
          )}
          {spark ? <Sparkline values={spark} color={SPARK_COLORS[tone]} wide={sparkWide} /> : null}
        </div>
      ) : null}
    </div>
  );
}
