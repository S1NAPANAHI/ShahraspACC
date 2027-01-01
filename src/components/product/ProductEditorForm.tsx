import { useCallback, useMemo, useState } from 'react';
import { useProductStore } from '@/stores/productStore';
import { useAccountsStore } from '@/stores/accountsStore';
import { toLatinDigits } from '@/lib/formatMoney';
import ProductEditorHeader from './ProductEditorHeader';
import ProductEditorFooter from './ProductEditorFooter';
import { BasicInfoSection, PricingSection } from './ProductEditorFormSections';
import {
  InventorySection,
  AccountingSection,
  DescriptionSection,
} from './ProductEditorMetaSections';
import type { ProductType } from '@/types/product';

export interface ProductEditorFormProps {
  mode: 'add' | 'edit';
  product?: any;
  busy: boolean;
  onSave: (input: any) => void;
  onCancel: () => void;
}

export default function ProductEditorForm({
  mode,
  product,
  busy,
  onSave,
  onCancel,
}: ProductEditorFormProps) {
  const { products } = useProductStore();
  const accounts = useAccountsStore(s => s.accounts);
  const [form, setForm] = useState<any>(() =>
    mode === 'edit' && product ? { ...product } : initialForm()
  );
  const [errors, setErrors] = useState<any>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [viewMode] = useState<'add' | 'view' | 'edit'>(mode);

  const accountList = useMemo(
    () => accounts.map((a: any) => ({ value: a.id, label: `${a.code} — ${a.name}` })),
    [accounts]
  );

  const isGoods = form.type === 'goods';

  const setField = useCallback((key: string, value: any) => {
    setForm((prev: any) => ({ ...prev, [key]: value }));
    setErrors((prev: any) => ({ ...prev, [key]: undefined }));
    setHasChanges(true);
  }, []);

  const validate = useCallback(() => {
    const e: any = {};
    if (!form.name.trim()) e.name = 'نام محصول/خدمت الزامی است';
    if (form.type === 'goods' && !form.category) e.category = 'دسته‌بندی الزامی است';
    if (form.type === 'goods' && !form.unit) e.unit = 'واحد سنجش الزامی است';
    if (parseCurrency(form.salePrice) <= 0) e.salePrice = 'قیمت فروش الزامی است';
    if (form.type === 'goods' && parseCurrency(form.purchasePrice) <= 0)
      e.purchasePrice = 'قیمت خرید الزامی است';
    if (!form.incomeAccountId) e.incomeAccountId = 'حساب درآمد الزامی است';
    if (!form.expenseAccountId) e.expenseAccountId = 'حساب هزینه الزامی است';
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [form]);

  const handleSave = useCallback(() => {
    if (!validate()) return;
    const input: any = {
      name: form.name.trim(),
      sku: form.sku || null,
      barcode: form.barcode || null,
      category: form.type,
      sale_price_minor: parseCurrency(form.salePrice),
      purchase_price_minor: parseCurrency(form.purchasePrice),
      currency: form.currency,
      income_account_id: form.incomeAccountId || null,
      expense_account_id: form.expenseAccountId || null,
      description: form.description || null,
      is_active: form.isActive,
    };
    if (mode === 'edit' && form.id) input.id = form.id;
    onSave(input);
  }, [form, mode, onSave, validate]);

  const handleCancel = useCallback(() => {
    if (hasChanges && !window.confirm('تغییرات ذخیره نشده‌اند. از انصراف اطمینان دارید؟')) return;
    onCancel();
  }, [hasChanges, onCancel]);

  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        handleSave();
      }}
      style={{ display: 'contents' }}
    >
      <ProductEditorHeader mode={viewMode} productName={form.name} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <BasicInfoSection
          form={form}
          errors={errors}
          setField={setField}
          busy={busy}
          products={products}
          isGoods={isGoods}
        />
        <PricingSection
          form={form}
          errors={errors}
          setField={setField}
          busy={busy}
          isGoods={isGoods}
        />
        <InventorySection
          form={form}
          errors={errors}
          setField={setField}
          busy={busy}
          isGoods={isGoods}
        />
        <AccountingSection
          form={form}
          errors={errors}
          setField={setField}
          busy={busy}
          isGoods={isGoods}
          accountList={accountList}
        />
        <DescriptionSection form={form} errors={errors} setField={setField} busy={busy} />
      </div>
      <ProductEditorFooter mode={mode} busy={busy} onSave={handleSave} onCancel={handleCancel} />
    </form>
  );
}

function initialForm() {
  return {
    type: 'goods' as ProductType,
    name: '',
    sku: '',
    barcode: '',
    category: '',
    unit: '',
    isActive: true,
    currency: 'IRR',
    salePrice: '',
    purchasePrice: '',
    vatIncluded: true,
    vatRate: '9',
    openingStock: '',
    minStock: '',
    warehouse: '',
    incomeAccountId: '',
    expenseAccountId: '',
    inventoryAccountId: '',
    description: '',
  };
}

function parseCurrency(v: string) {
  const raw = String(v).replace(/[^۰-۹0-9]/g, '');
  const n = parseInt(toLatinDigits(raw), 10) || 0;
  return n * 10;
}
