import type { BalanceSheetBlock } from './balanceSheetMath';
import { currencyLabel, formatMinor } from './balanceSheetConstants';

import React from 'react';

const labelStyle = {
  color: '#9A9A9A',
  fontSize: '11px',
  fontWeight: '500',
  textAlign: 'right',
} as const;

const amountStyle = {
  fontVariantNumeric: 'tabular-nums',
  fontFamily: "'JetBrains Mono', Consolas, monospace",
  fontSize: '13px',
  fontWeight: '600',
  color: '#F2F2F2',
  textAlign: 'left',
  whiteSpace: 'nowrap',
} as const;

const mutedAmountStyle = {
  ...amountStyle,
  color: '#9A9A9A',
  fontWeight: '400',
} as const;

const BALANCED_BADGE_STYLE: React.CSSProperties = {
  background: '#142E23',
  border: '1px solid #1F513B',
  borderRadius: '6px',
  color: '#34D399',
  fontSize: '11px',
  fontWeight: '600',
  padding: '2.5px 10px',
  whiteSpace: 'nowrap',
} as const;

const UNBALANCED_BADGE_STYLE: React.CSSProperties = {
  ...BALANCED_BADGE_STYLE,
  background: '#2E1B1B',
  border: '1px solid #7F1D1D',
  color: '#F87171',
};

function equationLine(
  label: string,
  value: string | null,
  options: { strong?: boolean; muted?: boolean; isNet?: boolean } = {},
) {
  const { strong = false, muted = false, isNet = false } = options;
  const displayValue = isNet && value === '0' ? '۰' : (value ?? '—');
  return (
    <div
      key={label}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        padding: '4px 0',
      }}
    >
      <span style={labelStyle}>{label}</span>
      <span
        dir="ltr"
        style={{
          ...amountStyle,
          ...(muted ? mutedAmountStyle : null),
          ...(strong ? { fontWeight: '700' } : null),
        }}
      >
        {displayValue}
      </span>
    </div>
  );
}

interface BalanceSheetSummaryProps {
  blocks: BalanceSheetBlock[];
}

export default function BalanceSheetSummary({ blocks }: BalanceSheetSummaryProps) {
  return (
    <div
      style={{
        background: '#222222',
        border: '1px solid #333333',
        borderRadius: '12px',
        padding: '20px',
        marginTop: '16px',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div style={{ color: '#F2F2F2', fontSize: '15px', fontWeight: '600', textAlign: 'right' }}>
          بررسی معادله حسابداری
        </div>
        <div style={{ color: '#9A9A9A', fontSize: '12px', textAlign: 'right' }}>
          مبالغ به ارز هر سبد محاسبه می‌شوند؛ سبدهای مختلف با هم جمع نمی‌شوند. سود (زیان) تجمیعی
          تا تاریخ از گزارش سود و زیان اضافه می‌شود.
        </div>
      </div>

      {blocks.map((b) => {
        const status = b.balanced;
        return (
          <div
            key={b.currency}
            style={{
              background: '#262626',
              border: '1px solid #363636',
              borderRadius: '8px',
              padding: '16px',
              marginTop: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                marginBottom: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  dir="ltr"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    fontSize: '11px',
                    fontWeight: '700',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    background: '#2D2D2D',
                    color: '#D4D4D4',
                    fontFamily: "'JetBrains Mono', Consolas, monospace",
                  }}
                >
                  {b.currency}
                </span>
                <span style={{ color: '#9A9A9A', fontSize: '12px' }}>
                  {currencyLabel(b.currency)}
                </span>
              </div>
              <span
                style={{
                  ...(status ? BALANCED_BADGE_STYLE : UNBALANCED_BADGE_STYLE),
                }}
              >
                {status ? 'تراز است' : 'عدم تراز'}
              </span>
            </div>

            {equationLine('جمع دارایی‌ها', formatMinor(b.assetTotal, b.exponent), {
              strong: true,
            })}
            {equationLine('جمع بدهی‌ها', formatMinor(b.liabilityTotal, b.exponent), {
              strong: true,
            })}
            {equationLine('جمع حقوق مالکین', formatMinor(b.equityTotal, b.exponent), {
              strong: true,
            })}
            {equationLine('سود (زیان) دوره جاری (تجمیعی تا تاریخ)', formatMinor(b.netProfit, b.exponent))}
            {equationLine('حقوق مالکین به‌همراه سود', formatMinor(b.equityWithProfit, b.exponent), {
              strong: true,
            })}

            <div
              style={{
                borderTop: '1px solid #3A3A3A',
                margin: '6px 0 2px',
                paddingTop: '6px',
              }}
            >
              {equationLine(
                'تراز (دارایی − بدهی − حقوق − سود)',
                formatMinor(b.residual, b.exponent) ?? '۰',
                { strong: true, isNet: true },
              )}
            </div>

            <div
              style={{
                color: status ? '#34D399' : '#F87171',
                fontSize: '12px',
                textAlign: 'right',
              }}
            >
              {status
                ? 'معادله در این ارز برابر است.'
                : `معادله در این ارز برابر نیست؛ اختلاف: ${formatMinor(
                    b.residual,
                    b.exponent,
                  ) ?? '۰'} ${currencyLabel(b.currency)}.`}
            </div>
          </div>
        );
      })}

      <div style={{ color: '#8A8A8A', fontSize: '12px', textAlign: 'right', marginTop: '12px' }}>
        جمع هر بخش به‌تفصیل در بالای جدول‌ها و معادله هر ارز در بخش «بررسی معادله حسابداری»
        مشاهده شود؛ مبالغ مختلف ارز با هم جمع‌بندی نشده‌اند.
      </div>
    </div>
  );
}
