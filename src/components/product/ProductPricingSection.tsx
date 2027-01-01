import type { ProductType } from '@/types/product';
import { toPersianDigits } from '@/lib/formatMoney';
import { CanonicalUnit, formatMoneyDisplay } from '@/lib/currency';

export interface ProductPricingSectionProps {
  type: ProductType;
  currency: string;
  salePrice: number;
  purchasePrice: number;
  vatIncluded?: boolean;
  vatRate?: string;
  onCurrencyChange: (value: string) => void;
  onSalePriceChange: (minor: number) => void;
  onPurchasePriceChange: (minor: number) => void;
  onVatToggle?: () => void;
  onVatRateChange?: (value: string) => void;
  showVat?: boolean;
  salePriceError?: string;
  purchasePriceError?: string;
  busy?: boolean;
}

const money = (minor: number, canonical: CanonicalUnit = 'RIAL'): string =>
  formatMoneyDisplay(minor, canonical);

const inputStyle = (error?: boolean) =>
  ({
    background: '#181B21',
    border: `1px solid ${error ? '#EF4444' : 'rgba(255,255,255,0.10)'}`,
    color: '#F4F4F5',
    borderRadius: '10px',
    padding: '11px 14px',
    fontSize: '15px',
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

const toggleStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  cursor: 'pointer',
  marginTop: '4px',
} as const;

const toggleThumbStyle = (active: boolean) =>
  ({
    width: '20px',
    height: '20px',
    borderRadius: '10px',
    background: active ? '#F59E0B' : '#A1A1AA',
    boxShadow: active ? '0 2px 4px rgba(245,158,11,0.35)' : '0 2px 4px rgba(0,0,0,0.25)',
  }) as const;

export default function ProductPricingSection({
  type,
  currency,
  salePrice,
  purchasePrice,
  vatIncluded = false,
  vatRate = '0',
  onCurrencyChange,
  onSalePriceChange,
  onPurchasePriceChange,
  onVatRateChange = () => {},
  showVat = false,
  salePriceError,
  purchasePriceError,
  busy,
}: ProductPricingSectionProps) {
  const saleMajor = salePrice / 10;
  const purchaseMajor = purchasePrice / 10;
  const profitAmount = salePrice - purchasePrice;
  const profitPct = salePrice > 0 ? Math.round((profitAmount / salePrice) * 100) : 0;
  const showPurchase = type === 'goods' || purchasePrice > 0;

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
          قیمت‌گذاری، ارز و مالیات
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Currency */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={labelStyle(false)}>واحد پول / نمایش قیمت</label>
          <select
            value={currency}
            onChange={e => onCurrencyChange(e.target.value)}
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
            <option value="IRR">تومان (IRT)</option>
            <option value="EUR">ارز خارجی (EUR)</option>
          </select>
          {currency !== 'IRR' && (
            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <input
                type="text"
                placeholder="نرخ برابری"
                disabled={busy}
                style={{
                  ...inputStyle(false),
                  fontSize: '13px',
                  fontVariantNumeric: 'tabular-nums',
                }}
              />
              <span style={{ color: '#71717A', fontSize: '12px', fontWeight: '500' }}>تومان</span>
            </div>
          )}
        </div>

        {/* VAT toggle */}
        {showVat && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={toggleStyle}>
              <div
                style={{
                  ...toggleThumbStyle(vatIncluded),
                  transition: 'transform 200ms',
                  transform: vatIncluded ? 'translateX(24px)' : 'translateX(2px)',
                }}
              />
              <span
                style={{ color: '#F4F4F5', fontSize: '13px', fontWeight: '600', marginLeft: '4px' }}
              >
                مشمول مالیات
              </span>
            </div>
            <select
              value={vatRate}
              onChange={e => onVatRateChange(e.target.value)}
              disabled={busy || !vatIncluded}
              style={{
                ...inputStyle(false),
                appearance: 'none',
                backgroundImage:
                  "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23A1A1AA%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E')",
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 12px center',
                backgroundSize: '16px',
                paddingRight: '36px',
                opacity: vatIncluded ? 1 : 0.5,
              }}
            >
              <option value="9">۹٪</option>
              <option value="10">۱۰٪</option>
              <option value="0">معاف</option>
            </select>
          </div>
        )}
      </div>

      {/* Sale price */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: '1 / -1' }}>
        <label style={labelStyle(true, !!salePriceError)}>
          قیمت فروش
          <span style={{ color: '#EF4444' }}> *</span>
        </label>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            type="text"
            value={toPersianDigits(
              saleMajor.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })
            )}
            onChange={e => {
              const raw = e.target.value.replace(/[^۰-۹0-9]/g, '');
              const v = parseInt(toLatinDigits(raw), 10) || 0;
              onSalePriceChange(v * 10);
            }}
            placeholder="۰"
            dir="ltr"
            disabled={busy}
            style={{ ...inputStyle(!!salePriceError), paddingRight: '56px' }}
          />
          <span
            style={{
              position: 'absolute',
              right: '12px',
              color: '#A1A1AA',
              fontSize: '14px',
              fontWeight: '600',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            تومان
          </span>
        </div>
        {salePriceError && <span style={errorTextStyle}>{salePriceError}</span>}
      </div>

      {/* Purchase price */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: '1 / -1' }}>
        <label style={labelStyle(type === 'goods', !!purchasePriceError)}>
          قیمت خرید / بهای تمام شده
          {type === 'goods' && <span style={{ color: '#EF4444' }}> *</span>}
        </label>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            type="text"
            value={
              purchaseMajor > 0
                ? toPersianDigits(
                    purchaseMajor.toLocaleString('en-US', {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    })
                  )
                : ''
            }
            onChange={e => {
              const raw = e.target.value.replace(/[^۰-۹0-9]/g, '');
              const v = parseInt(toLatinDigits(raw), 10) || 0;
              onPurchasePriceChange(v * 10);
            }}
            placeholder="۰"
            dir="ltr"
            disabled={busy || type !== 'goods'}
            style={{
              ...inputStyle(!!purchasePriceError),
              paddingRight: '56px',
              opacity: type === 'goods' ? 1 : 0.6,
            }}
          />
          <span
            style={{
              position: 'absolute',
              right: '12px',
              color: '#A1A1AA',
              fontSize: '14px',
              fontWeight: '600',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            تومان
          </span>
        </div>
        {purchasePriceError && <span style={errorTextStyle}>{purchasePriceError}</span>}
        {!showPurchase && <span style={helperStyle}>قیمت تمام‌شده خدمت (اختیاری)</span>}
      </div>

      {/* Profit helper */}
      {salePrice > 0 && purchasePrice > 0 && (
        <div
          style={{
            gridColumn: '1 / -1',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '6px',
          }}
        >
          <span style={{ color: '#10B981', fontSize: '12px', fontWeight: '700' }}>▲</span>
          <span style={{ color: '#F4F4F5', fontSize: '13px', fontWeight: '500' }}>
            حاشیه سود: {profitPct}٪ ({money(profitAmount)})
          </span>
        </div>
      )}
    </section>
  );
}

function toLatinDigits(value: string): string {
  return value.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
}
