import { formatMoney } from '@/lib/formatMoney';
import MoneyText from '@/components/ui/MoneyText';
import { Button } from '@/components/ui/button';
import type { AccountOption, CurrencyBalance, LineRow } from './entryTypes';

export const inputStyle = {
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--color-border)',
  background: 'var(--color-surface)',
  color: 'var(--color-ink)',
} as const;

interface LineRowEditorProps {
  row: LineRow;
  index: number;
  accounts: AccountOption[];
  currencyByAccountId: ReadonlyMap<string, string>;
  exponentByAccountId: ReadonlyMap<string, number>;
  onUpdate: (index: number, patch: Partial<LineRow>) => void;
  onRemove: (index: number) => void;
  onEnterAdd: () => void;
}

export function LineRowEditor({
  row,
  index,
  accounts,
  currencyByAccountId,
  exponentByAccountId,
  onUpdate,
  onRemove,
  onEnterAdd,
}: LineRowEditorProps) {
  const selectClass = 'w-full px-2 py-2 text-sm';

  function formatAmountDisplay(minorStr: string): string {
    const minor = Number.parseInt(minorStr, 10);
    if (Number.isNaN(minor)) return '';
    const currency = currencyByAccountId.get(row.account_id) ?? 'IRR';
    const exponent = exponentByAccountId.get(row.account_id) ?? 2;
    return formatMoney(minor, currency, exponent);
  }

  return (
    <tr>
      <td className="px-2 py-1.5" style={{ borderColor: 'var(--color-border)' }}>
        {index + 1}
      </td>
      <td className="px-2 py-1.5">
        <select
          aria-label={`حساب ردیف ${index + 1}`}
          value={row.account_id}
          onChange={e => onUpdate(index, { account_id: e.target.value })}
          className={selectClass}
          style={inputStyle}
        >
          {accounts.map(account => (
            <option key={account.id} value={account.id}>
              {account.code} — {account.name}
            </option>
          ))}
        </select>
      </td>
      <td className="px-2 py-1.5">
        <input
          id={`newentry-amount-${index}`}
          type="text"
          inputMode="numeric"
          dir="ltr"
          aria-label={`مبلغ ردیف ${index + 1}`}
          value={row.amount}
          onChange={e => onUpdate(index, { amount: e.target.value })}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onEnterAdd();
            }
          }}
          className="w-full px-2 py-2 text-sm"
          style={inputStyle}
        />
        {row.amount && (
          <span className="mt-1 block text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {formatAmountDisplay(row.amount)}
          </span>
        )}
      </td>
      <td className="px-2 py-1.5">
        <select
          aria-label={`طرف ردیف ${index + 1}`}
          value={row.side}
          onChange={e => onUpdate(index, { side: e.target.value as 'debit' | 'credit' })}
          className={selectClass}
          style={inputStyle}
        >
          <option value="debit">بدهکار</option>
          <option value="credit">بستانکار</option>
        </select>
      </td>
      <td className="px-2 py-1.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(index)}
          aria-label={`حذف ردیف ${index + 1}`}
        >
          حذف
        </Button>
      </td>
    </tr>
  );
}

interface BalanceBarProps {
  balances: ReadonlyMap<string, CurrencyBalance>;
  allBalanced: boolean;
}

export function BalanceBar({ balances, allBalanced }: BalanceBarProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-4 flex flex-wrap gap-2 rounded-md border px-3 py-2 text-sm"
      style={{
        borderColor: 'var(--color-border)',
        background: allBalanced ? 'var(--color-success-bg)' : 'var(--color-surface-hover)',
        color: allBalanced ? 'var(--color-success)' : 'var(--color-text-secondary)',
      }}
    >
      {balances.size === 0 ? (
        <span>برای دیدن وضعیت توازن، مبلغ ردیف‌ها را وارد کنید.</span>
      ) : (
        Array.from(balances.entries()).map(([currency, b]) => {
          const diff = b.debit - b.credit;
          return (
            <span key={currency} className="inline-flex items-center gap-1">
              <span dir="ltr" className="font-mono">
                {currency}
              </span>
              {' — بدهکار '}
              <MoneyText minor={b.debit} exponent={b.exponent} />
              {' ، بستانکار '}
              <MoneyText minor={b.credit} exponent={b.exponent} />
              {diff === 0 ? (
                <strong> — متوازن</strong>
              ) : (
                <strong>
                  {' — اختلاف '}
                  <MoneyText minor={Math.abs(diff)} exponent={b.exponent} />
                </strong>
              )}
            </span>
          );
        })
      )}
    </div>
  );
}
