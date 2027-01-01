import type { ProductType } from '@/types/product';

export interface ProductInventorySectionProps {
  type: ProductType;
  openingStock: number;
  minStock: number;
  warehouse: string | null;
  onOpeningStockChange: (value: number) => void;
  onMinStockChange: (value: number) => void;
  onWarehouseChange: (value: string | null) => void;
  openingStockError?: string;
  minStockError?: string;
  busy?: boolean;
}

const inputStyle = (error?: boolean) =>
  ({
    background: '#181B21',
    border: `1px solid ${error ? '#EF4444' : 'rgba(255,255,255,0.10)'}`,
    color: '#F4F4F5',
    borderRadius: '10px',
    padding: '11px 14px',
    fontSize: '14px',
    fontVariantNumeric: 'tabular-nums',
    fontFamily: "'Vazirmatn Variable', Vazirmatn, 'JetBrains Mono', Consolas, monospace",
    outline: 'none',
    transition: 'border-color 150ms, box-shadow 150ms',
    width: '100%',
  }) as const;

const labelStyle = (_required?: boolean, _error?: boolean) =>
  ({
    color: '#F4F4F5',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '6px',
    display: 'block',
  }) as const;

const errorTextStyle = {
  color: '#EF4444',
  fontSize: '11px',
  marginTop: '4px',
  fontWeight: '500',
} as const;

const helperStyle = {
  color: '#71717A',
  fontSize: '12px',
  marginTop: '4px',
  fontWeight: '500',
} as const;

export default function ProductInventorySection({
  type,
  openingStock,
  minStock,
  warehouse,
  onOpeningStockChange,
  onMinStockChange,
  onWarehouseChange,
  openingStockError,
  minStockError,
  busy,
}: ProductInventorySectionProps) {
  if (type !== 'goods') return null;

  return (
    <section
      style={{
        background: '#121418',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '16px',
        padding: '22px 24px',
        marginBottom: '16px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '18px',
          paddingBottom: '12px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <span
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '5px',
            background: '#F59E0B',
            display: 'inline-block',
          }}
        />
        <h3 style={{ color: '#F4F4F5', fontSize: '17px', fontWeight: '700', margin: 0 }}>
          موجودی انبار
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={labelStyle(false, !!openingStockError)}>موجودی اولیه</label>
          <input
            type="text"
            value={openingStock > 0 ? openingStock.toLocaleString('en-US') : ''}
            onChange={e => {
              const raw = e.target.value.replace(/[^0-9]/g, '');
              const v = parseInt(raw, 10) || 0;
              onOpeningStockChange(v);
            }}
            placeholder="۰"
            dir="ltr"
            disabled={busy}
            style={inputStyle(!!openingStockError)}
          />
          <span style={{ color: '#A1A1AA', fontSize: '12px', marginTop: '2px' }}>کیلوگرم</span>
          {openingStockError && <span style={errorTextStyle}>{openingStockError}</span>}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={labelStyle(false, !!minStockError)}>حداقل موجودی (نقطه سفارش)</label>
          <input
            type="text"
            value={minStock > 0 ? minStock.toLocaleString('en-US') : ''}
            onChange={e => {
              const raw = e.target.value.replace(/[^0-9]/g, '');
              const v = parseInt(raw, 10) || 0;
              onMinStockChange(v);
            }}
            placeholder="۰"
            dir="ltr"
            disabled={busy}
            style={inputStyle(!!minStockError)}
          />
          <span style={{ color: '#A1A1AA', fontSize: '12px', marginTop: '2px' }}>کیلوگرم</span>
          {minStockError && <span style={errorTextStyle}>{minStockError}</span>}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={labelStyle(false)}>انبار پیش‌فرض</label>
          <select
            value={warehouse ?? ''}
            onChange={e => onWarehouseChange(e.target.value || null)}
            disabled={busy}
            style={{
              ...inputStyle(false),
              appearance: 'none',
              backgroundImage:
                "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23A1A1AA%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E')",
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              backgroundSize: '16px',
              paddingRight: '36px',
            }}
          >
            <option value="">انتخاب انبار…</option>
            <option value="main">انبار اصلی</option>
            <option value="shop">انبار فروشگاه</option>
            <option value="warehouse2">انبار ثانویه</option>
          </select>
        </div>
      </div>

      <p style={{ ...helperStyle, color: '#71717A' }}>
        ارزش ریالی موجودی اولیه به‌صورت خودکار از قیمت خرید محاسبه می‌شود.
      </p>
    </section>
  );
}
