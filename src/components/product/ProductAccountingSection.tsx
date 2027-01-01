import type { ProductType } from '@/types/product';

export interface ProductAccountingSectionProps {
  type: ProductType;
  incomeAccountId: string | null;
  expenseAccountId: string | null;
  inventoryAccountId: string | null;
  onIncomeAccountChange: (value: string | null) => void;
  onExpenseAccountChange: (value: string | null) => void;
  onInventoryAccountChange: (value: string | null) => void;
  incomeAccountError?: string;
  expenseAccountError?: string;
  accounts: { id: string; code: string; name: string }[];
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

const helperStyle = {
  color: '#71717A',
  fontSize: '12px',
  marginTop: '6px',
  fontWeight: '500',
} as const;

const accountLabel = (a: { id: string; code: string; name: string }) => `${a.code} - ${a.name}`;

export default function ProductAccountingSection({
  type,
  incomeAccountId,
  expenseAccountId,
  inventoryAccountId,
  onIncomeAccountChange,
  onExpenseAccountChange,
  onInventoryAccountChange,
  incomeAccountError,
  expenseAccountError,
  accounts,
  busy,
}: ProductAccountingSectionProps) {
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
          حساب‌های معین و سرفصل حسابداری
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={labelStyle(true, !!incomeAccountError)}>
            حساب درآمد
            <span style={{ color: '#EF4444' }}> *</span>
          </label>
          <select
            value={incomeAccountId ?? ''}
            onChange={e => onIncomeAccountChange(e.target.value || null)}
            disabled={busy}
            style={{
              ...inputStyle(!!incomeAccountError),
              appearance: 'none',
              backgroundImage:
                "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23A1A1AA%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E')",
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              backgroundSize: '16px',
              paddingRight: '36px',
            }}
          >
            <option value="">انتخاب حساب درآمد…</option>
            {accounts.map(a => (
              <option key={a.id} value={a.id}>
                {accountLabel(a)}
              </option>
            ))}
          </select>
          {incomeAccountError && <span style={errorTextStyle}>{incomeAccountError}</span>}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={labelStyle(true, !!expenseAccountError)}>
            حساب هزینه / بهای تمام شده
            <span style={{ color: '#EF4444' }}> *</span>
          </label>
          <select
            value={expenseAccountId ?? ''}
            onChange={e => onExpenseAccountChange(e.target.value || null)}
            disabled={busy}
            style={{
              ...inputStyle(!!expenseAccountError),
              appearance: 'none',
              backgroundImage:
                "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23A1A1AA%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E')",
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              backgroundSize: '16px',
              paddingRight: '36px',
            }}
          >
            <option value="">انتخاب حساب هزینه…</option>
            {accounts.map(a => (
              <option key={a.id} value={a.id}>
                {accountLabel(a)}
              </option>
            ))}
          </select>
          {expenseAccountError && <span style={errorTextStyle}>{expenseAccountError}</span>}
        </div>

        {type === 'goods' && (
          <div
            style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '6px' }}
          >
            <label style={labelStyle(false)}>حساب موجودی کالا</label>
            <select
              value={inventoryAccountId ?? ''}
              onChange={e => onInventoryAccountChange(e.target.value || null)}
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
              <option value="">انتخاب حساب موجودی کالا…</option>
              {accounts.map(a => (
                <option key={a.id} value={a.id}>
                  {accountLabel(a)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <p style={{ ...helperStyle }}>
        برای ثبت خودکار اسناد حسابداری هنگام خرید و فروش استفاده می‌شود.
      </p>
    </section>
  );
}
