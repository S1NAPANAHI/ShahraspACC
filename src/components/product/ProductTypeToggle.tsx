import type { ProductType } from '@/types/product';

export interface ProductTypeToggleProps {
  value: ProductType;
  onChange: (value: ProductType) => void;
}

const optionStyle = (active: boolean) =>
  ({
    flex: 1,
    padding: '10px 14px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    color: active ? '#0B0C0E' : '#A1A1AA',
    background: active ? '#F59E0B' : 'transparent',
    border: active ? '1px solid rgba(245,158,11,0.45)' : '1px solid rgba(255,255,255,0.10)',
    cursor: 'pointer',
    textAlign: 'center' as const,
    transition: 'all 150ms',
  }) as const;

export default function ProductTypeToggle({ value, onChange }: ProductTypeToggleProps) {
  const isGoods = value === 'goods';
  return (
    <div
      style={{
        display: 'flex',
        gap: '8px',
        background: '#16191F',
        border: '1px solid rgba(255,255,255,0.10)',
        borderRadius: '12px',
        padding: '4px',
        justifyContent: 'center',
      }}
    >
      <button
        type="button"
        onClick={() => onChange('goods')}
        style={optionStyle(isGoods)}
        aria-pressed={isGoods}
      >
        کالا 📦
      </button>
      <button
        type="button"
        onClick={() => onChange('service')}
        style={optionStyle(!isGoods)}
        aria-pressed={!isGoods}
      >
        خدمت 💼
      </button>
    </div>
  );
}
