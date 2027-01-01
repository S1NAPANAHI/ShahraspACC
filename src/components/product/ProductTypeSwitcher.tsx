import type { ProductType } from '@/types/product';

export interface ProductTypeSwitcherProps {
  value: ProductType;
  onChange: (value: ProductType) => void;
}

const optionStyle = (active: boolean) =>
  ({
    flex: 1,
    padding: '10px 14px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    color: active ? '#0B0C0E' : '#A1A1AA',
    background: active ? '#F59E0B' : 'transparent',
    border: active ? 'none' : '1px solid rgba(255,255,255,0.10)',
    cursor: 'pointer',
    textAlign: 'center' as const,
    transition: 'all 150ms',
  }) as const;

const iconStyle = { marginLeft: '6px', fontSize: '16px' } as const;

export default function ProductTypeSwitcher({ value, onChange }: ProductTypeSwitcherProps) {
  const isGoods = value === 'goods';
  return (
    <div
      style={{
        display: 'flex',
        gap: '8px',
        background: '#181B21',
        border: '1px solid rgba(255,255,255,0.10)',
        borderRadius: '12px',
        padding: '4px',
      }}
    >
      <button
        type="button"
        onClick={() => onChange('goods')}
        style={optionStyle(isGoods)}
        aria-pressed={isGoods}
      >
        کالا (Product)
        <span style={iconStyle}>📦</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('service')}
        style={optionStyle(!isGoods)}
        aria-pressed={!isGoods}
      >
        خدمت (Service)
        <span style={iconStyle}>💼</span>
      </button>
    </div>
  );
}
