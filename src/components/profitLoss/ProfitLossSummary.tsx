import { currencyLabel, money } from './profitLossConstants';

interface ProfitLossSummaryProps {
  netByCurrency: Map<string, { net: number; exponent: number }>;
}

export default function ProfitLossSummary({ netByCurrency }: ProfitLossSummaryProps) {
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
      <div style={{ color: '#9A9A9A', fontSize: '13px', fontWeight: '600', textAlign: 'right', marginBottom: '12px' }}>
        خالص سود و زیان (درآمد − هزینه)
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {Array.from(netByCurrency.entries()).map(([currency, { net, exponent }]) => (
          <div
            key={currency}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '8px',
            }}
          >
            <span
              style={{
                fontSize: '13px',
                fontWeight: '500',
                color: '#9A9A9A',
                fontFamily: "'JetBrains Mono', Consolas, monospace",
                whiteSpace: 'nowrap',
              }}
            >
              {currencyLabel(currency)}
            </span>
            <span
              dir="ltr"
              style={{
                fontVariantNumeric: 'tabular-nums',
                fontFamily: "'JetBrains Mono', Consolas, monospace",
                fontSize: '16px',
                fontWeight: '700',
                color: net >= 0 ? '#34D399' : '#F87171',
                whiteSpace: 'nowrap',
              }}
            >
              {money(net, exponent)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
