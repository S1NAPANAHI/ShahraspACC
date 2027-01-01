import type { ProductType } from '@/types/product';

export interface ProductBasicInfoSectionProps {
  type: ProductType;
  name: string;
  sku: string | null;
  barcode: string | null;
  category: string | null;
  unit: string | null;
  isActive: boolean;
  onNameChange: (value: string) => void;
  onSkuChange: (value: string | null) => void;
  onBarcodeChange: (value: string | null) => void;
  onCategoryChange: (value: string | null) => void;
  onUnitChange: (value: string | null) => void;
  onActiveChange: (value: boolean) => void;
  nameError?: string;
  skuError?: string;
  categoryError?: string;
  unitError?: string;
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

const toggleRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  marginTop: '4px',
} as const;

const toggleThumbStyle = (active: boolean) =>
  ({
    width: '22px',
    height: '22px',
    borderRadius: '11px',
    background: active ? '#10B981' : '#A1A1AA',
    boxShadow: active ? '0 2px 4px rgba(16,185,129,0.35)' : '0 2px 4px rgba(0,0,0,0.25)',
  }) as const;

export default function ProductBasicInfoSection({
  type,
  name,
  sku,
  barcode,
  category,
  unit,
  isActive,
  onNameChange,
  onSkuChange,
  onBarcodeChange,
  onCategoryChange,
  onUnitChange,
  onActiveChange,
  nameError,
  skuError,
  categoryError,
  unitError,
  busy,
}: ProductBasicInfoSectionProps) {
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
          اطلاعات پایه
        </h3>
        <span style={{ color: '#71717A', fontSize: '12px', fontWeight: '500', marginLeft: 'auto' }}>
          نام، SKU و دسته‌بندی
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name - full width */}
        <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={labelStyle(true, !!nameError)}>
            نام محصول/خدمت
            <span style={{ color: '#EF4444' }}> *</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={e => onNameChange(e.target.value)}
            placeholder="مثلاً قهوه دانه‌ای عربیکا ۱ کیلو"
            disabled={busy}
            style={inputStyle(!!nameError)}
          />
          {nameError && <span style={errorTextStyle}>{nameError}</span>}
        </div>

        {/* SKU */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={labelStyle(false, !!skuError)}>شماره یکتای SKU</label>
          <input
            type="text"
            value={sku ?? ''}
            onChange={e => onSkuChange(e.target.value || null)}
            placeholder="COF-001"
            dir="ltr"
            disabled={busy}
            style={{
              ...inputStyle(!!skuError),
              fontFamily: "'Vazirmatn Variable', Vazirmatn, 'JetBrains Mono', Consolas, monospace",
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '0.05em',
            }}
          />
          {skuError && <span style={errorTextStyle}>{skuError}</span>}
        </div>

        {/* Barcode (goods only) */}
        {type === 'goods' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={labelStyle(false)}>بارکد (Barcode)</label>
            <input
              type="text"
              value={barcode ?? ''}
              onChange={e => onBarcodeChange(e.target.value || null)}
              placeholder=" read barcode…"
              dir="ltr"
              disabled={busy}
              style={{
                ...inputStyle(false),
                fontFamily: "'JetBrains Mono', Consolas, monospace",
                fontSize: '13px',
              }}
            />
          </div>
        )}

        {/* Category */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={labelStyle(true, !!categoryError)}>
            دسته‌بندی
            <span style={{ color: '#EF4444' }}> *</span>
          </label>
          <select
            value={category ?? ''}
            onChange={e => onCategoryChange(e.target.value || null)}
            disabled={busy}
            style={{
              ...inputStyle(!!categoryError),
              appearance: 'none',
              backgroundImage:
                "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23A1A1AA%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E')",
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              backgroundSize: '16px',
              paddingRight: '36px',
            }}
          >
            <option value="">انتخاب دسته‌بندی…</option>
            <option value="goods">کالا</option>
            <option value="service">خدمات</option>
          </select>
          {categoryError && <span style={errorTextStyle}>{categoryError}</span>}
        </div>

        {/* Unit (goods only) */}
        {type === 'goods' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={labelStyle(true, !!unitError)}>
              واحد سنجش
              <span style={{ color: '#EF4444' }}> *</span>
            </label>
            <select
              value={unit ?? ''}
              onChange={e => onUnitChange(e.target.value || null)}
              disabled={busy}
              style={{
                ...inputStyle(!!unitError),
                appearance: 'none',
                backgroundImage:
                  "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23A1A1AA%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E')",
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 12px center',
                backgroundSize: '16px',
                paddingRight: '36px',
              }}
            >
              <option value="">انتخاب واحد…</option>
              <option value="عدد">عدد</option>
              <option value="کیلوگرم">کیلوگرم</option>
              <option value=" گرم">گرم</option>
              <option value="لیتر">لیتر</option>
              <option value="متر">متر</option>
              <option value="بسته">بسته</option>
              <option value="جفت">جفت</option>
            </select>
            {unitError && <span style={errorTextStyle}>{unitError}</span>}
          </div>
        )}
      </div>

      {/* Status toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '8px' }}>
        <label style={{ color: '#F4F4F5', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
          وضعیت
        </label>
        <div
          style={{
            ...toggleRowStyle,
            cursor: 'pointer',
            border: `1px solid ${isActive ? '#10B981' : 'rgba(255,255,255,0.10)'}`,
            background: isActive ? 'rgba(16,185,129,0.12)' : 'transparent',
            borderRadius: '10px',
            padding: '6px',
          }}
          onClick={() => onActiveChange(!isActive)}
        >
          <div
            style={{
              ...toggleThumbStyle(isActive),
              transition: 'transform 200ms',
              transform: isActive ? 'translateX(24px)' : 'translateX(2px)',
            }}
          />
          <span
            style={{ color: '#F4F4F5', fontSize: '13px', fontWeight: '600', marginLeft: '4px' }}
          >
            {isActive ? 'فعال' : 'غیرفعال'}
          </span>
        </div>
        <span style={{ color: '#71717A', fontSize: '12px', fontStyle: 'italic' }}>
          موارد غیرفعال در فاکتورهای جدید قابل انتخاب نیستند.
        </span>
      </div>
    </section>
  );
}
