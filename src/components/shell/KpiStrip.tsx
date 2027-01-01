import React from 'react';

export interface KpiCell {
  label: string;
  value: string | number;
  variant?: 'default' | 'money' | 'positive' | 'negative' | 'warning';
}

export interface KpiStripProps {
  cells: KpiCell[];
}

const VARIANT_STYLE: Record<string, React.CSSProperties> = {
  default: { color: '#F2F2F2', fontSize: '20px', fontWeight: '600', fontVariantNumeric: 'tabular-nums', lineHeight: '1' },
  money: { color: '#E0A030', fontSize: '15px', fontWeight: '600', whiteSpace: 'nowrap', lineHeight: '1' },
  positive: { color: '#34D399', fontSize: '20px', fontWeight: '600', fontVariantNumeric: 'tabular-nums', lineHeight: '1' },
  negative: { color: '#F87171', fontSize: '20px', fontWeight: '600', fontVariantNumeric: 'tabular-nums', lineHeight: '1' },
  warning: { color: '#E0A030', fontSize: '20px', fontWeight: '600', fontVariantNumeric: 'tabular-nums', lineHeight: '1' },
};

export default function KpiStrip({ cells }: KpiStripProps) {
  if (!cells || cells.length === 0) return null;
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cells.length}, 1fr)`,
        gap: '12px',
      }}
    >
      {cells.map((cell, i) => {
        const isMoney = cell.variant === 'money';
        return (
          <div
            key={i}
            className="bg-[#2B2B2B] border border-[#3C3C3C] rounded-[10px] px-3.5 py-3 flex flex-col justify-center gap-1.5 text-right"
            style={{ minHeight: '64px' }}
          >
            <span style={{ color: '#9A9A9A', fontSize: '12px', lineHeight: '1' }}>{cell.label}</span>
            <span
              style={{
                ...VARIANT_STYLE[cell.variant ?? 'default'],
                ...(isMoney ? { fontSize: '15px', whiteSpace: 'nowrap' } : {}),
              }}
            >
              {cell.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
