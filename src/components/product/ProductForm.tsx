import { useState, useCallback } from 'react';
import ProductNameSection from './ProductNameSection';
import ProductSkuSection from './ProductSkuSection';
import ProductCategorySection from './ProductCategorySection';
import ProductPricingSection from './ProductPricingSection';
import ProductAccountSection from './ProductAccountSection';
import ProductDescriptionSection from './ProductDescriptionSection';
import ProductCurrencySection from './ProductCurrencySection';
import ProductActiveSection from './ProductActiveSection';
import ProductFormActions from './ProductFormActions';
import type { CreateProductInput, Product } from '@/types/product';

export interface ProductFormProps {
  product?: Product; // when provided, edit mode
  accounts: { id: string; code: string; name: string }[];
  onSave: (product: { id?: string } & CreateProductInput & { is_active?: boolean }) => void;
  onCancel: () => void;
  busy?: boolean;
}

export default function ProductForm({
  product,
  accounts,
  onSave,
  onCancel,
  busy = false,
}: ProductFormProps) {
  const isEdit = !!product?.id;
  const [values, setValues] = useState<CreateProductInput & { is_active?: boolean }>({
    name: '',
    sku: null,
    category: 'goods',
    sale_price_minor: 0,
    purchase_price_minor: 0,
    currency: 'IRR',
    income_account_id: null,
    expense_account_id: null,
    description: null,
    is_active: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const setField = useCallback(
    <K extends keyof CreateProductInput>(key: K, value: CreateProductInput[K]) => {
      setValues(prev => ({ ...prev, [key]: value }));
      setErrors(prev => ({ ...prev, [key]: '' }));
    },
    []
  );

  const validate = useCallback((): boolean => {
    const next: Record<string, string> = {};
    let ok = true;
    if (!values.name) {
      next.name = 'نام محصول/خدمت الزامی است';
      ok = false;
    }
    if (values.sale_price_minor < 0) {
      next.sale_price_minor = 'قیمت فروش باید غیر منفی باشد';
      ok = false;
    }
    if (values.purchase_price_minor < 0) {
      next.purchase_price_minor = 'قیمت خرید باید غیر منفی باشد';
      ok = false;
    }
    if (!values.income_account_id) {
      next.income_account_id = 'حساب درآمد الزامی است';
      ok = false;
    }
    if (!values.expense_account_id) {
      next.expense_account_id = 'حساب هزینه الزامی است';
      ok = false;
    }
    setErrors(next);
    return ok;
  }, [values]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!validate()) return;
      onSave({ ...values, id: product?.id, is_active: values.is_active });
    },
    [values, validate, product?.id, onSave]
  );

  const accountOptions = accounts.map(a => ({ value: a.id, label: `${a.code} — ${a.name}` }));

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" dir="rtl" lang="fa">
      <ProductNameSection
        value={values.name}
        onChange={v => setField('name', v)}
        error={errors.name}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <ProductSkuSection value={values.sku ?? ''} onChange={v => setField('sku', v)} />
        <ProductCategorySection
          value={values.category}
          onChange={v => setField('category', v)}
          error={errors.category}
        />
      </div>

      <ProductPricingSection
        type={values.category}
        salePrice={values.sale_price_minor}
        purchasePrice={values.purchase_price_minor}
        currency={values.currency}
        onCurrencyChange={v => setField('currency', v)}
        onSalePriceChange={v => setField('sale_price_minor', v)}
        onPurchasePriceChange={v => setField('purchase_price_minor', v)}
        salePriceError={errors.sale_price_minor}
        purchasePriceError={errors.purchase_price_minor}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <ProductCurrencySection value={values.currency} onChange={v => setField('currency', v)} />
        <ProductActiveSection
          checked={values.is_active ?? true}
          onChange={v => setField('is_active', v)}
        />
      </div>

      <ProductAccountSection
        incomeAccountId={values.income_account_id ?? ''}
        expenseAccountId={values.expense_account_id ?? ''}
        onIncomeAccountChange={v => setField('income_account_id', v)}
        onExpenseAccountChange={v => setField('expense_account_id', v)}
        accounts={accountOptions}
        incomeAccountError={errors.income_account_id}
        expenseAccountError={errors.expense_account_id}
      />

      <ProductDescriptionSection
        description={values.description ?? ''}
        onDescriptionChange={v => setField('description', v)}
      />

      <ProductFormActions busy={busy} isEdit={isEdit} onCancel={onCancel} />
    </form>
  );
}
