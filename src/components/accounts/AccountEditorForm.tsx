import { useCallback, useState } from 'react';
import type { Account, AccountInput, AccountType } from '@/types/account';
import { Label } from '@/components/ui/label';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

const selectStyle = {
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--color-border)',
  background: 'var(--color-surface)',
  color: 'var(--color-ink)',
} as const;

interface Props {
  mode: 'add' | 'edit';
  initial?: Account | null;
  busy: boolean;
  onSave: (input: AccountInput) => Promise<void>;
  onCancel: () => void;
}

const section = (title: string, children: React.ReactNode) => (
  <section
    style={{
      background: '#121418',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '16px',
      padding: '20px 22px',
      marginBottom: '16px',
    }}
  >
    <h3
      style={{
        color: '#F4F4F5',
        fontSize: '15px',
        fontWeight: '700',
        margin: '0 0 14px 0',
        letterSpacing: '-0.01em',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <span
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: '#F59E0B',
          display: 'inline-block',
        }}
      />
      {title}
    </h3>
    {children}
  </section>
);

const field = (label: string, required: boolean, input: React.ReactNode) => (
  <div className="flex flex-col gap-1">
    <Label
      htmlFor={label.toLowerCase().replace(/\s+/g, '-')}
      className="text-sm font-medium"
      style={{ color: '#71717A' }}
    >
      {label}
      {required ? ' *' : ''}
    </Label>
    {input}
  </div>
);

const TYPE_OPTIONS: Array<{ value: AccountType; label: string }> = [
  { value: 'asset', label: 'دارایی' },
  { value: 'liability', label: 'بدهی' },
  { value: 'equity', label: 'حقوق مالکانه' },
  { value: 'revenue', label: 'درآمد' },
  { value: 'expense', label: 'هزینه' },
];

const CURRENCY_OPTIONS = [
  { value: 'IRR', label: 'تومان (IRT)' },
  { value: 'EUR', label: 'یورو (EUR)' },
];

export default function AccountEditorForm({ mode, initial, busy, onSave, onCancel }: Props) {
  const saveLabel = mode === 'edit' ? 'ذخیره تغییرات' : 'ثبت حساب';
  const [code, setCode] = useState(initial?.code ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [accountType, setAccountType] = useState<AccountType>(initial?.account_type ?? 'asset');
  const [currency, setCurrency] = useState(initial?.currency ?? 'IRR');
  const [minorUnitExponent, setMinorUnitExponent] = useState(
    String(initial?.minor_unit_exponent ?? 2)
  );
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const setField = useCallback((key: string, value: string) => {
    switch (key) {
      case 'code':
        setCode(value);
        break;
      case 'name':
        setName(value);
        break;
      case 'account_type':
        setAccountType(value as AccountType);
        break;
      case 'currency':
        setCurrency(value);
        break;
      case 'minor_unit_exponent':
        setMinorUnitExponent(value);
        break;
    }
    setErrors(prev => ({ ...prev, [key]: undefined }));
    setHasChanges(true);
  }, []);

  const validate = useCallback((): boolean => {
    const e: Record<string, string> = {};
    if (!code.trim()) e.code = 'کد حساب الزامی است';
    if (!name.trim()) e.name = 'نام حساب الزامی است';
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [code, name]);

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    const input: AccountInput = {
      ...(mode === 'edit' ? { id: initial!.id } : {}),
      code: code.trim(),
      name: name.trim(),
      account_type: accountType,
      currency,
      minor_unit_exponent: parseInt(minorUnitExponent, 10) || 2,
      parent_id: null,
    };
    await onSave(input);
  }, [mode, initial, code, name, accountType, currency, minorUnitExponent, onSave, validate]);

  const handleCancel = useCallback(() => {
    if (hasChanges) {
      setConfirmCancelOpen(true);
      return;
    }
    onCancel();
  }, [hasChanges, onCancel]);

  const confirmDiscard = useCallback(() => {
    setConfirmCancelOpen(false);
    onCancel();
  }, [onCancel]);

  const title = mode === 'add' ? 'ثبت حساب جدید' : 'ویرایش حساب';
  const subtitle =
    mode === 'add'
      ? 'اطلاعات حساب را برای ثبت در دفتر کل وارد کنید (کد و نام الزامی هستند)'
      : 'تغییرات را در مشخصات حساب اعمال کنید';

  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        void handleSave();
      }}
      className="w-full max-w-3xl mx-auto flex flex-col gap-4"
      style={{ background: 'transparent' }}
    >
      <div style={{ marginBottom: '24px' }}>
        <h2
          style={{
            color: '#F4F4F5',
            fontSize: '20px',
            fontWeight: '700',
            margin: 0,
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </h2>
        <p style={{ color: '#A1A1AA', fontSize: '13px', margin: '6px 0 0 0' }}>{subtitle}</p>
      </div>

      {section(
        'شناسایی حساب',
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field(
            'کد حساب *',
            true,
            <input
              id="account-code"
              value={code}
              onChange={e => setField('code', e.target.value)}
              required
              dir="ltr"
              className="w-full px-3 py-2 text-sm font-mono"
              style={{
                ...selectStyle,
                borderColor: errors.code ? 'rgba(239,68,68,0.5)' : undefined,
              }}
            />
          )}
          {field(
            'نام حساب *',
            true,
            <input
              id="account-name"
              value={name}
              onChange={e => setField('name', e.target.value)}
              required
              className="w-full px-3 py-2 text-sm"
              style={{
                ...selectStyle,
                borderColor: errors.name ? 'rgba(239,68,68,0.5)' : undefined,
              }}
            />
          )}
          {field(
            'نوع حساب',
            false,
            <select
              id="account-type"
              value={accountType}
              onChange={e => setField('account_type', e.target.value as AccountType)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            >
              {TYPE_OPTIONS.map(t => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          )}
          {field(
            'واحد پول',
            false,
            <select
              id="account-currency"
              value={currency}
              onChange={e => setField('currency', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            >
              {CURRENCY_OPTIONS.map(c => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          )}
          {field(
            'تعداد رقم اعشار',
            false,
            <input
              id="account-minor-unit-exponent"
              type="tel"
              dir="ltr"
              value={minorUnitExponent}
              onChange={e => setField('minor_unit_exponent', e.target.value)}
              placeholder="۲"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
        </div>
      )}

      <div
        style={{
          marginTop: '26px',
          display: 'flex',
          gap: '10px',
          justifyContent: 'flex-end',
          paddingTop: '16px',
          borderTop: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <button
          type="button"
          onClick={handleCancel}
          disabled={busy}
          style={{
            background: 'transparent',
            color: '#A1A1AA',
            borderRadius: '8px',
            padding: '10px 24px',
            fontSize: '14px',
            fontWeight: '600',
            border: '1px solid rgba(255,255,255,0.10)',
            cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy ? 0.5 : 1,
          }}
        >
          انصراف
        </button>
        <button
          type="button"
          onClick={() => {
            void handleSave();
          }}
          disabled={busy}
          style={{
            background: busy ? '#B45309' : '#F59E0B',
            color: '#0B0C0E',
            borderRadius: '8px',
            padding: '10px 24px',
            fontSize: '14px',
            fontWeight: '700',
            border: 'none',
            cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy ? 0.6 : 1,
          }}
        >
          {saveLabel}
        </button>
      </div>

      <ConfirmDialog
        open={confirmCancelOpen}
        title="تغییرات ذخیره نشده‌اند"
        description="از انصراف اطمینان دارید؟ تغییرات اعمال نشده‌اند."
        confirmLabel="انصراف"
        cancelLabel="مقاییدن"
        onConfirm={confirmDiscard}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </form>
  );
}
