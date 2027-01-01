import type { Product } from '@/types/product';
import { CanonicalUnit, formatMoneyDisplay } from '@/lib/currency';

export interface ProductEditorViewProps {
  product: Product;
  onEdit: () => void;
  onBack: () => void;
}

const money = (minor: number, canonical: CanonicalUnit = 'RIAL'): string =>
  formatMoneyDisplay(minor, canonical);

const statusPill = (isActive: boolean) =>
  ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    fontWeight: '700',
    background: isActive ? 'rgba(16,185,129,0.12)' : 'rgba(161,161,161,0.12)',
    color: isActive ? '#10B981' : '#A1A1AA',
    padding: '4px 10px',
    borderRadius: '8px',
  }) as const;

const dot = (color: string) =>
  ({
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: color,
  }) as const;

const fieldRow = (label: string, value: React.ReactNode) => (
  <div
    style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginBottom: '10px' }}
  >
    <span style={{ color: '#71717A', fontSize: '13px', fontWeight: '500' }}>{label}</span>
    <div style={{ color: '#F4F4F5', fontSize: '14px' }}>{value}</div>
  </div>
);

export default function ProductEditorView({ product, onEdit, onBack }: ProductEditorViewProps) {
  const status = product.is_active ? 'موجود' : 'ناموجود';
  const categoryLabel = product.category === 'goods' ? 'کالا' : 'خدمات';

  return (
    <div
      style={{
        minHeight: '100vh',
        fontFamily: "'Vazirmatn Variable', Vazirmatn, system-ui, sans-serif",
        padding: '40px 20px',
      }}
    >
      <div className="max-w-5xl mx-auto">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '24px',
          }}
        >
          <div>
            <h1
              style={{
                color: '#F4F4F5',
                fontSize: '20px',
                fontWeight: '700',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              مشاهده جزئیات محصول/خدمت
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                background: 'transparent',
                color: '#A1A1AA',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '14px',
                fontWeight: '600',
                border: '1px solid rgba(255,255,255,0.10)',
                cursor: 'pointer',
              }}
            >
              بازگشت به لیست
            </button>
            <button
              type="button"
              onClick={onEdit}
              style={{
                background: 'transparent',
                color: '#F59E0B',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '14px',
                fontWeight: '700',
                border: '1px solid rgba(245,158,11,0.45)',
                cursor: 'pointer',
              }}
            >
              ویرایش محصول
            </button>
          </div>
        </div>

        {/* Metadata bar */}
        <div
          style={{
            background: '#121418',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '20px',
            padding: '16px 20px',
            marginBottom: '24px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ color: '#71717A', fontSize: '12px', fontWeight: '500' }}>
              تاریخ ایجاد
            </span>
            <span style={{ color: '#F4F4F5', fontSize: '13px' }}>{product.created_at}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ color: '#71717A', fontSize: '12px', fontWeight: '500' }}>
              آخرین ویرایش
            </span>
            <span style={{ color: '#F4F4F5', fontSize: '13px' }}>{product.updated_at}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '120px' }}>
            <span style={{ color: '#71717A', fontSize: '12px', fontWeight: '500' }}>وضعیت</span>
            <span style={{ ...statusPill(product.is_active) }}>
              <span style={dot(product.is_active ? '#10B981' : '#A1A1AA')} />
              {status}
            </span>
          </div>
        </div>

        {/* Read-only summary grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            style={{
              background: '#121418',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '20px',
              padding: '20px',
            }}
          >
            <h3
              style={{
                color: '#F4F4F5',
                fontSize: '16px',
                fontWeight: '700',
                margin: '0 0 14px 0',
              }}
            >
              اطلاعات پایه
            </h3>
            {fieldRow('نام محصول/خدمت', product.name)}
            {fieldRow('شماره یکتای SKU', product.sku ?? '—')}
            {fieldRow('دسته‌بندی', categoryLabel)}
            {fieldRow('واحد سنجش', product.category === 'goods' ? 'کیلوگرم' : '—')}
            {fieldRow('ارز', product.currency === 'IRR' ? 'تومان (IRT)' : product.currency)}
            {fieldRow(
              'وضعیت',
              <span
                style={{
                  ...statusPill(product.is_active),
                  color: product.is_active ? '#10B981' : '#A1A1AA',
                }}
              >
                <span style={dot(product.is_active ? '#10B981' : '#A1A1AA')} />
                {status}
              </span>
            )}
          </div>

          <div
            style={{
              background: '#121418',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '20px',
              padding: '20px',
            }}
          >
            <h3
              style={{
                color: '#F4F4F5',
                fontSize: '16px',
                fontWeight: '700',
                margin: '0 0 14px 0',
              }}
            >
              قیمت‌گذاری
            </h3>
            {fieldRow('قیمت فروش', money(product.sale_price_minor))}
            {fieldRow(
              'قیمت خرید / بهای تمام شده',
              product.purchase_price_minor === 0 ? (
                <span style={{ color: '#71717A' }}>—</span>
              ) : (
                money(product.purchase_price_minor)
              )
            )}
          </div>

          <div
            style={{
              background: '#121418',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '20px',
              padding: '20px',
              gridColumn: '1 / -1',
            }}
          >
            <h3
              style={{
                color: '#F4F4F5',
                fontSize: '16px',
                fontWeight: '700',
                margin: '0 0 14px 0',
              }}
            >
              حساب‌های معین حسابداری
            </h3>
            {fieldRow('حساب درآمد', product.income_account_id ?? 'تعریف نشده')}
            {fieldRow('حساب هزینه / بهای تمام شده', product.expense_account_id ?? 'تعریف نشده')}
            {product.category === 'goods' &&
              fieldRow('حساب موجودی کالا', product.income_account_id ?? 'تعریف نشده')}
          </div>

          <div
            style={{
              background: '#121418',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '20px',
              padding: '20px',
              gridColumn: '1 / -1',
            }}
          >
            <h3
              style={{
                color: '#F4F4F5',
                fontSize: '16px',
                fontWeight: '700',
                margin: '0 0 14px 0',
              }}
            >
              توضیحات
            </h3>
            <p
              style={{
                color: '#F4F4F5',
                fontSize: '14px',
                lineHeight: '1.7',
                whiteSpace: 'pre-wrap',
                margin: 0,
              }}
            >
              {product.description ?? 'توضیحات ثبت نشده است.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
