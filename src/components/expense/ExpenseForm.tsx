import { useState, useCallback, type ChangeEvent } from 'react';
import MoneyInput from '@/components/forms/MoneyInput';
import ExpenseCategorySelect from '@/components/expense/ExpenseCategorySelect';
import ReceiptUpload from '@/components/expense/ReceiptUpload';
import { type Expense, type CreateExpenseInput, type ExpenseStatus } from '@/types/expense';
import { DEFAULT_EXPENSE_CATEGORIES } from '@/stores/expenseStore';

export interface ExpenseFormProps {
  expense?: Expense; // when provided, edit mode
  onSave: (expense: { id?: string } & CreateExpenseInput & { status?: ExpenseStatus }) => void;
  onCancel: () => void;
  busy?: boolean;
}

export default function ExpenseForm({ expense, onSave, onCancel, busy = false }: ExpenseFormProps) {
  const isEdit = !!expense?.id;
  const [values, setValues] = useState<CreateExpenseInput & { status?: ExpenseStatus }>({
    date: '',
    category: '',
    description: null,
    amount_minor: 0,
    currency: 'IRR',
    tax_minor: 0,
    reference: null,
    account_id: null,
    status: isEdit ? (expense.status as ExpenseStatus) : 'draft',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const setField = useCallback(
    <K extends keyof CreateExpenseInput>(key: K, value: CreateExpenseInput[K]) => {
      setValues(prev => ({ ...prev, [key]: value }));
      setErrors(prev => ({ ...prev, [key]: '' }));
    },
    []
  );

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value, type, checked } = e.target as HTMLInputElement & { name: string };
      if (type === 'checkbox') {
        setValues(prev => ({ ...prev, [name]: checked }));
      } else if (
        name === 'date' ||
        name === 'category' ||
        name === 'currency' ||
        name === 'reference' ||
        name === 'account_id'
      ) {
        setValues(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: '' }));
      } else {
        // numeric handled by MoneyInput directly
        setValues(prev => ({ ...prev, [name]: value }));
      }
    },
    []
  );

  const validate = useCallback((): boolean => {
    const next: Record<string, string> = {};
    let ok = true;
    if (!values.date) {
      next.date = 'تاریخ الزامی است';
      ok = false;
    }
    if (!values.category) {
      next.category = 'دسته‌بندی الزامی است';
      ok = false;
    }
    if (!values.amount_minor || values.amount_minor <= 0) {
      next.amount_minor = 'مبلغ باید بیشتر از صفر باشد';
      ok = false;
    }
    setErrors(next);
    return ok;
  }, [values]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!validate()) return;
      onSave({ ...values, id: expense?.id, status: values.status });
    },
    [values, validate, expense?.id, onSave]
  );

  const currency = values.currency || 'IRR';
  const exponent = currency === 'IRR' ? 0 : 2;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="expense-date" className="text-sm" style={{ color: 'var(--color-ink)' }}>
            تاریخ
            <span style={{ color: 'var(--color-error)' }}> *</span>
          </label>
          <input
            id="expense-date"
            name="date"
            type="date"
            value={values.date}
            onChange={handleChange}
            required
            aria-invalid={!!errors.date ? true : undefined}
            aria-describedby={errors.date ? 'expense-date-error' : undefined}
            className="px-3 py-2 text-sm"
            style={{
              borderRadius: 'var(--radius-md)',
              border: `1px solid ${errors.date ? 'var(--color-error)' : 'var(--color-border)'}`,
              background: 'var(--color-surface)',
              color: 'var(--color-ink)',
            }}
          />
          {errors.date && (
            <span
              id="expense-date-error"
              className="text-xs"
              style={{ color: 'var(--color-error)' }}
            >
              {errors.date}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="expense-category"
            className="text-sm"
            style={{ color: 'var(--color-ink)' }}
          >
            دسته‌بندی
            <span style={{ color: 'var(--color-error)' }}> *</span>
          </label>
          <ExpenseCategorySelect
            id="expense-category"
            value={values.category}
            categories={DEFAULT_EXPENSE_CATEGORIES}
            onChange={v => setField('category', v)}
            error={errors.category}
            required
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="expense-description"
          className="text-sm"
          style={{ color: 'var(--color-ink)' }}
        >
          توضیحات
        </label>
        <textarea
          id="expense-description"
          name="description"
          value={values.description ?? ''}
          onChange={handleChange}
          rows={2}
          className="px-3 py-2 text-sm"
          style={{
            borderRadius: 'var(--radius-md)',
            border: `1px solid var(--color-border)`,
            background: 'var(--color-surface)',
            color: 'var(--color-ink)',
          }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="expense-amount" className="text-sm" style={{ color: 'var(--color-ink)' }}>
            مبلغ
            <span style={{ color: 'var(--color-error)' }}> *</span>
          </label>
          <MoneyInput
            id="expense-amount"
            label=""
            value={values.amount_minor}
            exponent={exponent}
            onChange={minor => setField('amount_minor', minor)}
            error={errors.amount_minor}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="expense-tax" className="text-sm" style={{ color: 'var(--color-ink)' }}>
            مالیات
          </label>
          <MoneyInput
            id="expense-tax"
            label=""
            value={values.tax_minor ?? 0}
            exponent={exponent}
            onChange={minor => setField('tax_minor', minor)}
            error={errors.tax_minor}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="expense-currency"
            className="text-sm"
            style={{ color: 'var(--color-ink)' }}
          >
            ارز
          </label>
          <input
            id="expense-currency"
            name="currency"
            value={currency}
            onChange={e => setField('currency', e.target.value)}
            className="px-3 py-2 text-sm"
            style={{
              borderRadius: 'var(--radius-md)',
              border: `1px solid var(--color-border)`,
              background: 'var(--color-surface)',
              color: 'var(--color-ink)',
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="expense-reference"
            className="text-sm"
            style={{ color: 'var(--color-ink)' }}
          >
            مرجع / شماره فاکتور
          </label>
          <input
            id="expense-reference"
            name="reference"
            value={values.reference ?? ''}
            onChange={handleChange}
            className="px-3 py-2 text-sm"
            style={{
              borderRadius: 'var(--radius-md)',
              border: `1px solid var(--color-border)`,
              background: 'var(--color-surface)',
              color: 'var(--color-ink)',
            }}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="expense-status" className="text-sm" style={{ color: 'var(--color-ink)' }}>
            وضعیت
          </label>
          <select
            id="expense-status"
            name="status"
            value={values.status}
            onChange={e =>
              setValues(prev => ({ ...prev, status: e.target.value as ExpenseStatus }))
            }
            className="px-3 py-2 text-sm"
            style={{
              borderRadius: 'var(--radius-md)',
              border: `1px solid var(--color-border)`,
              background: 'var(--color-surface)',
              color: 'var(--color-ink)',
            }}
          >
            <option value="draft">پیش‌نویس</option>
            <option value="posted">ثبت‌شده</option>
            {isEdit ? (
              <>
                <option value="reversed">برگشت شده</option>
                <option value="voided">لغو شده</option>
              </>
            ) : null}
          </select>
        </div>
      </div>

      {isEdit && (
        <div
          className="flex flex-col gap-1 pt-2 border-t border-solid"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <label className="text-sm" style={{ color: 'var(--color-ink)' }}>
            رسید / فایل ضمیمه
          </label>
          <ReceiptUpload expenseId={expense.id} disabled={busy} />
        </div>
      )}
      {!isEdit && (
        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
          رسید را بعد از ثبت و ویرایش هزینه می‌توان ضمیمه کرد.
        </p>
      )}

      <div className="flex gap-3 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="px-4 py-2 rounded text-sm"
          style={{
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-ink)',
            cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy ? 0.5 : 1,
          }}
        >
          انصراف
        </button>
        <button
          type="submit"
          disabled={busy}
          className="px-4 py-2 rounded text-sm"
          style={{
            background: 'var(--color-ink)',
            color: 'var(--color-text-inverse)',
            cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy ? 0.5 : 1,
          }}
        >
          {busy ? 'ذخیره در حال انجام…' : isEdit ? 'ذخیره تغییرات' : 'ثبت هزینه'}
        </button>
      </div>
    </form>
  );
}
