import ProductEditorCard from './ProductEditorCard';
import UnifiedSelect from './UnifiedSelect';
import UnifiedTextarea from './UnifiedTextarea';

interface MetaProps {
  form: any;
  errors: any;
  setField: (key: string, value: any) => void;
  busy: boolean;
  isGoods?: boolean;
  accountList?: { value: string; label: string }[];
}

export function InventorySection({ form, setField, busy, isGoods }: MetaProps) {
  if (!isGoods) return null;
  return (
    <div className="lg:col-span-6">
      <ProductEditorCard title="موجودی انبار">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <UnifiedTextarea
              rows={1}
              label="موجودی اولیه"
              value={form.openingStock}
              onChange={v => setField('openingStock', v)}
              placeholder="۰"
              disabled={busy}
            />
            <span style={{ color: '#71717A', fontSize: '12px', marginTop: '2px' }}>کیلوگرم</span>
          </div>
          <div>
            <UnifiedTextarea
              rows={1}
              label="حداقل موجودی (نقطه سفارش)"
              value={form.minStock}
              onChange={v => setField('minStock', v)}
              placeholder="۰"
              disabled={busy}
            />
            <span style={{ color: '#71717A', fontSize: '12px', marginTop: '2px' }}>کیلوگرم</span>
          </div>
          <div className="md:col-span-2">
            <UnifiedSelect
              value={form.warehouse}
              onChange={v => setField('warehouse', v)}
              label="انبار پیش‌فرض"
              placeholder="انتخاب انبار…"
              disabled={busy}
              options={[
                { value: 'main', label: 'انبار اصلی' },
                { value: 'shop', label: 'انبار فروشگاه' },
                { value: 'warehouse2', label: 'انبار مرکزی' },
              ]}
            />
          </div>
        </div>
        <p style={{ color: '#71717A', fontSize: '12px', marginTop: '6px', fontStyle: 'italic' }}>
          ارزش ریالی موجودی اولیه به‌صورت خودکار از قیمت خرید محاسبه می‌شود.
        </p>
      </ProductEditorCard>
    </div>
  );
}

export function AccountingSection({
  form,
  errors,
  setField,
  busy,
  isGoods = false,
  accountList = [],
}: MetaProps) {
  return (
    <div className={isGoods ? 'lg:col-span-6' : 'lg:col-span-12'}>
      <ProductEditorCard title="سرفصل‌های حسابداری" subtitle="برای ثبت خودکار اسناد خرید و فروش">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <UnifiedSelect
              value={form.incomeAccountId}
              onChange={v => setField('incomeAccountId', v)}
              label="حساب درآمد"
              required
              error={errors.incomeAccountId}
              placeholder="انتخاب حساب درآمد…"
              disabled={busy}
              options={accountList}
            />
          </div>
          <div className="md:col-span-2">
            <UnifiedSelect
              value={form.expenseAccountId}
              onChange={v => setField('expenseAccountId', v)}
              label="حساب هزینه / بهای تمام شده"
              required
              error={errors.expenseAccountId}
              placeholder="انتخاب حساب هزینه…"
              disabled={busy}
              options={accountList}
            />
          </div>
          {isGoods && (
            <div className="md:col-span-2">
              <UnifiedSelect
                value={form.inventoryAccountId}
                onChange={v => setField('inventoryAccountId', v)}
                label="حساب موجودی کالا"
                placeholder="انتخاب حساب موجودی کالا…"
                disabled={busy}
                options={accountList}
              />
            </div>
          )}
        </div>
        <p style={{ color: '#71717A', fontSize: '12px', marginTop: '6px', fontStyle: 'italic' }}>
          برای ثبت خودکار اسناد حسابداری هنگام خرید و فروش استفاده می‌شود.
        </p>
      </ProductEditorCard>
    </div>
  );
}

export function DescriptionSection({ form, errors, setField, busy }: MetaProps) {
  return (
    <div className="lg:col-span-12">
      <ProductEditorCard title="توضیحات">
        <UnifiedTextarea
          label="توضیحات"
          value={form.description}
          onChange={v => setField('description', v)}
          placeholder="توضیحات تکمیلی درباره محصول، شرایط گارانتی یا جزئیات خدمات…"
          disabled={busy}
          error={errors.description}
        />
      </ProductEditorCard>
    </div>
  );
}
