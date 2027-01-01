import ProductEditorCard from './ProductEditorCard';
import ProductStatusToggle from './ProductStatusToggle';
import ProductCurrencyInput from './ProductCurrencyInput';
import UnifiedSelect from './UnifiedSelect';
import UnifiedTextarea from './UnifiedTextarea';
import { formatMoneyPlain, toPersianDigits, toLatinDigits } from '@/lib/formatMoney';
import { generateSKU } from '@/lib/skuGenerator';
import type { ProductType } from '@/types/product';

const money = (minor: number) => {
  const raw = formatMoneyPlain(minor, 0, 'en-US');
  return `${toPersianDigits(raw)} تومان`;
};

interface SectionsProps {
  form: any;
  errors: any;
  setField: (key: string, value: any) => void;
  busy: boolean;
  products?: any[];
  isGoods?: boolean;
}

export function BasicInfoSection({
  form,
  errors,
  setField,
  busy,
  products = [],
  isGoods = false,
}: SectionsProps) {
  return (
    <div className="lg:col-span-12">
      <ProductEditorCard title="اطلاعات پایه" subtitle="نام، SKU و دسته‌بندی">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <UnifiedTextarea
              rows={1}
              label="نام محصول/خدمت"
              required
              error={errors.name}
              value={form.name}
              onChange={v => setField('name', v)}
              placeholder="مثلاً قهوه دانه‌ای عربیکا ۱ کیلو"
              disabled={busy}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <UnifiedTextarea
                rows={1}
                label="شماره یکتای SKU"
                error={errors.sku}
                value={form.sku}
                onChange={v => setField('sku', v)}
                placeholder="COF-001"
                disabled={busy}
              />
              <button
                type="button"
                onClick={() => {
                  const existing = products.map(p => p.sku ?? '').filter(s => s.length > 0);
                  setField('sku', generateSKU(form.name, existing));
                }}
                disabled={busy}
                style={generateSkuBtn()}
              >
                تولید خودکار
              </button>
            </div>
          </div>
          <div>
            <UnifiedSelect
              value={form.category}
              onChange={v => setField('category', v as ProductType)}
              label="دسته‌بندی"
              required
              error={errors.category}
              placeholder="انتخاب دسته‌بندی…"
              disabled={busy}
              options={[
                { value: 'goods', label: 'کالا' },
                { value: 'service', label: 'خدمات' },
              ]}
            />
          </div>
          {isGoods && (
            <div>
              <UnifiedTextarea
                rows={1}
                label="بارکد (Barcode)"
                value={form.barcode}
                onChange={v => setField('barcode', v)}
                placeholder="۶۲۶۰۱۲۳۴۵۶۷۸۹"
                disabled={busy}
              />
            </div>
          )}
          {isGoods && (
            <div>
              <UnifiedSelect
                value={form.unit}
                onChange={v => setField('unit', v)}
                label="واحد سنجش"
                required
                error={errors.unit}
                placeholder="انتخاب واحد…"
                disabled={busy}
                options={[
                  { value: 'عدد', label: 'عدد' },
                  { value: 'کیلوگرم', label: 'کیلوگرم' },
                  { value: 'گرم', label: 'گرم' },
                  { value: 'لیتر', label: 'لیتر' },
                  { value: 'متر', label: 'متر' },
                  { value: 'بسته', label: 'بسته' },
                ]}
              />
            </div>
          )}
        </div>
        <div style={{ marginTop: '6px' }}>
          <ProductStatusToggle checked={form.isActive} onChange={v => setField('isActive', v)} />
        </div>
      </ProductEditorCard>
    </div>
  );
}

export function PricingSection({ form, errors, setField, busy, isGoods }: SectionsProps) {
  const saleMinor = parseCurrency(form.salePrice);
  const purchaseMinor = parseCurrency(form.purchasePrice);
  const profitAmount = saleMinor - purchaseMinor;
  const profitPct = saleMinor > 0 ? Math.round((profitAmount / saleMinor) * 100) : 0;

  return (
    <div className="lg:col-span-12">
      <ProductEditorCard title="قیمت‌گذاری، ارز و مالیات">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <UnifiedSelect
              value={form.currency}
              onChange={v => setField('currency', v)}
              label="واحد پول"
              disabled={busy}
              options={[
                { value: 'IRR', label: 'تومان (IRT)' },
                { value: 'EUR', label: 'یورو (EUR)' },
              ]}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span style={{ color: '#71717A', fontSize: '12px', fontWeight: '500' }}>
                نرخ ارز / برابری
              </span>
              <input
                type="text"
                placeholder="۱ تومان"
                dir="ltr"
                disabled={busy || form.currency === 'IRR'}
                style={{
                  background: form.currency === 'IRR' ? '#0B0D11' : '#121418',
                  border: `1px solid ${form.currency === 'IRR' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.10)'}`,
                  color: form.currency === 'IRR' ? '#71717A' : '#F4F4F5',
                  borderRadius: '8px',
                  padding: '11px 14px',
                  fontSize: '13px',
                  fontVariantNumeric: 'tabular-nums',
                  fontFamily: "'JetBrains Mono', Consolas, monospace",
                  width: '100%',
                  opacity: form.currency === 'IRR' ? 0.5 : 1,
                }}
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}
            >
              <ProductStatusToggle
                checked={form.vatIncluded}
                onChange={() => setField('vatIncluded', !form.vatIncluded)}
              />
            </div>
            <UnifiedSelect
              value={form.vatRate}
              onChange={v => setField('vatRate', v)}
              disabled={busy || !form.vatIncluded}
              options={[
                { value: '9', label: '۹٪' },
                { value: '10', label: '۱۰٪' },
                { value: '0', label: 'معاف' },
              ]}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <ProductCurrencyInput
              label="قیمت فروش"
              required
              error={errors.salePrice}
              value={form.salePrice}
              onChange={v => setField('salePrice', v)}
              placeholder="۹,۸۰۰,۰۰۰"
              disabled={busy}
            />
          </div>
          <div>
            <ProductCurrencyInput
              label="قیمت خرید / بهای تمام شده"
              required={isGoods}
              error={errors.purchasePrice}
              value={form.purchasePrice}
              onChange={v => setField('purchasePrice', v)}
              placeholder="۷,۲۰۰,۰۰۰"
              disabled={busy || !isGoods}
            />
          </div>
        </div>
        {saleMinor > 0 && purchaseMinor > 0 && (
          <div
            style={{
              marginTop: '10px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '10px',
              padding: '10px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ color: '#71717A', fontSize: '12px', fontWeight: '600' }}>
              حاشیه سود تخمینی:
            </span>
            <span
              style={{
                color: '#10B981',
                fontSize: '13px',
                fontWeight: '700',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {profitPct}٪ (+{money(profitAmount)})
            </span>
          </div>
        )}
      </ProductEditorCard>
    </div>
  );
}

function generateSkuBtn() {
  return {
    background: 'transparent',
    color: '#A1A1AA',
    border: '1px solid rgba(255,255,255,0.10)',
    borderRadius: '8px',
    padding: '6px 12px',
    fontSize: '12px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  } as const;
}

function parseCurrency(v: string) {
  const raw = String(v).replace(/[^۰-۹0-9]/g, '');
  const n = parseInt(toLatinDigits(raw), 10) || 0;
  return n * 10;
}
