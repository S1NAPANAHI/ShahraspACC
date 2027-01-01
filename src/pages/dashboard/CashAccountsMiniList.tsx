import { Link } from 'react-router-dom';
import MoneyText from '@/components/ui/MoneyText';
import type { CashAccountBalance } from './metrics';

interface Props {
  accounts: CashAccountBalance[]; // already sorted: primary first, then by COA code
  exponentFor: (currency: string) => number;
  primaryCurrency: string;
}

/**
 * «حسابات بانکی» mini-list panel: top 3 primary-currency cash account balances.
 * Borderless card, charcoal palette, token classes only (no inline styles).
 */
export default function CashAccountsMiniList({
  accounts,
  exponentFor,
  primaryCurrency: _primaryCurrency,
}: Props) {
  return (
    <section aria-label="حسابات نقد و بانک" className="rounded-lg p-4 bg-surface-alt">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-text-primary">حسابات بانکی</h3>
        <Link
          to="/chart-of-accounts"
          className="text-sm text-primary-500 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
        >
          مشاهده همه
        </Link>
      </div>
      {accounts.length === 0 ? (
        <p className="py-6 text-center text-sm text-text-secondary">هیچ حسابی ثبت نشده است</p>
      ) : (
        <ul className="flex flex-col gap-3 divide-y divide-border">
          {accounts.slice(0, 3).map(account => (
            <li key={account.accountId}>
              <div className="flex items-center justify-between gap-3 py-2">
                <div>
                  <span className="truncate font-medium text-sm text-text-primary">
                    {account.name}
                  </span>
                  <span className="text-xs text-text-secondary font-mono">{account.code}</span>
                </div>
                <MoneyText
                  minor={account.balanceMinor}
                  exponent={exponentFor(account.currency)}
                  unit={account.currency}
                  className="font-medium tabular-nums"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
