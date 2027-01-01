import { useState, useEffect } from 'react';
import { formatMoney } from '@/lib/formatMoney';
import { useAccountsStore } from '@/stores/accountsStore';
import { listJournalEntries } from '@/lib/ipc/reports';
import { Button } from '@/components/ui/button';
import MoneyText from '@/components/ui/MoneyText';
import DateText from '@/components/ui/DateText';
import EmptyState from '@/components/ui/EmptyState';

interface Props {
  invoiceId: string;
  invoiceTotalMinor: number;
  invoiceCurrency: string;
  invoiceExponent: number;
  amountDueMinor: number;
  onClose: () => void;
  onAllocate: (allocations: Array<{ journal_entry_id: string; amount_minor: number }>) => void;
}

interface ARAPEntry {
  id: string;
  date: string;
  description: string;
  account_name: string;
  account_code: string;
  currency: string;
  exponent: number;
  balance_minor: number;
}

const inputStyle = {
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--color-border)',
  background: 'var(--color-surface)',
  color: 'var(--color-ink)',
} as const;

export default function PaymentAllocation({
  invoiceId,
  invoiceTotalMinor,
  invoiceCurrency,
  invoiceExponent,
  amountDueMinor,
  onClose,
  onAllocate,
}: Props) {
  const accounts = useAccountsStore(s => s.accounts);
  const [entries, setEntries] = useState<ARAPEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [allocations, setAllocations] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function loadEntries() {
      setLoading(true);
      try {
        const journalEntries = await listJournalEntries();
        const arApAccounts = accounts.filter(
          a => a.account_type === 'asset' || a.account_type === 'liability'
        );
        const arApAccountIds = new Set(arApAccounts.map(a => a.id));

        const filtered: ARAPEntry[] = [];
        for (const entry of journalEntries) {
          if (entry.status !== 'posted') continue;
          for (let lineIndex = 0; lineIndex < entry.lines.length; lineIndex++) {
            const line = entry.lines[lineIndex];
            if (arApAccountIds.has(line.account_id)) {
              const account = accounts.find(a => a.id === line.account_id);
              if (account) {
                const balance = line.debit_minor - line.credit_minor;
                if (balance !== 0) {
                  filtered.push({
                    id: `${entry.id}-${lineIndex}`,
                    date: entry.date,
                    description: entry.description,
                    account_name: account.name,
                    account_code: account.code,
                    currency: line.currency,
                    exponent: account.minor_unit_exponent,
                    balance_minor: balance,
                  });
                }
              }
            }
          }
        }
        setEntries(filtered);
      } catch (err) {
        setError(String(err));
      } finally {
        setLoading(false);
      }
    }
    loadEntries();
  }, [accounts]);

  const totalAllocated = Object.values(allocations).reduce((sum, v) => sum + v, 0);
  const remaining = amountDueMinor - totalAllocated;

  function handleAllocationChange(entryId: string, value: string) {
    const amount = value ? Number.parseInt(value, 10) : 0;
    if (Number.isNaN(amount) || amount < 0) return;
    if (amount > amountDueMinor) return;
    setAllocations(prev => ({ ...prev, [entryId]: amount }));
  }

  async function handleSubmit() {
    if (totalAllocated === 0) return;
    setBusy(true);
    try {
      const allocationList = Object.entries(allocations)
        .filter(([, v]) => v > 0)
        .map(([journal_entry_id, amount_minor]) => ({ journal_entry_id, amount_minor }));
      await onAllocate(allocationList);
      onClose();
    } catch (err) {
      setError(String(err));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <p className="p-8 text-center" style={{ color: 'var(--color-text-secondary)' }}>
        در حال بارگذاری اسناد…
      </p>
    );
  }
  if (error) {
    return (
      <p
        className="rounded-md border px-4 py-3 text-center"
        style={{
          borderColor: 'var(--color-border)',
          background: 'var(--color-error-bg)',
          color: 'var(--color-error)',
        }}
      >
        خطا: {error}
      </p>
    );
  }

  return (
    <div
      className="w-full max-w-3xl rounded-lg border p-6"
      style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
    >
      <h2 className="mb-4 text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        تخصیص پرداخت برای <span dir="ltr">{invoiceId}</span>
      </h2>

      <div className="mb-4 rounded p-4" style={{ background: 'var(--color-surface-hover)' }}>
        <div className="flex justify-between text-sm">
          <span>جمع فاکتور</span>
          <span>{formatMoney(invoiceTotalMinor, invoiceCurrency, invoiceExponent)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>مبلغ قابل پرداخت</span>
          <span>{formatMoney(amountDueMinor, invoiceCurrency, invoiceExponent)}</span>
        </div>
        <div className="flex justify-between text-sm font-semibold">
          <span>در حال تخصیص</span>
          <span>
            <MoneyText minor={totalAllocated} exponent={invoiceExponent} unit={invoiceCurrency} />
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span>مانده</span>
          <span>{formatMoney(remaining, invoiceCurrency, invoiceExponent)}</span>
        </div>
      </div>

      {entries.length === 0 && (
        <EmptyState
          title="سند دریافتنی/پرداختنی یافت نشد"
          description="سند ثبت‌شده‌ای برای تخصیص پرداخت موجود نیست."
        />
      )}

      {entries.length > 0 && (
        <div
          className="max-h-96 overflow-y-auto rounded border"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr style={{ background: 'var(--color-surface-hover)' }}>
                <th className="p-2 text-start font-medium">تاریخ</th>
                <th className="p-2 text-start font-medium">حساب</th>
                <th className="p-2 text-start font-medium">شرح</th>
                <th className="p-2 text-end font-medium">مانده</th>
                <th className="p-2 text-end font-medium">تخصیص</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(entry => (
                <tr key={entry.id} style={{ borderColor: 'var(--color-border)' }}>
                  <td className="border-t p-2" style={{ borderColor: 'var(--color-border)' }}>
                    <DateText value={entry.date} />
                  </td>
                  <td className="border-t p-2" style={{ borderColor: 'var(--color-border)' }}>
                    {entry.account_code} — {entry.account_name}
                  </td>
                  <td
                    className="border-t p-2"
                    style={{
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {entry.description}
                  </td>
                  <td
                    className="border-t p-2 text-end"
                    style={{ borderColor: 'var(--color-border)' }}
                  >
                    {formatMoney(entry.balance_minor, entry.currency, entry.exponent)}
                  </td>
                  <td className="border-t p-2" style={{ borderColor: 'var(--color-border)' }}>
                    <input
                      type="number"
                      min="0"
                      max={amountDueMinor}
                      step="1"
                      value={allocations[entry.id] ?? ''}
                      onChange={e => handleAllocationChange(entry.id, e.target.value)}
                      className="w-full px-2 py-1 text-sm"
                      style={inputStyle}
                      placeholder="مبلغ (واحد کوچک ارز)"
                      aria-label={`مبلغ تخصیص ${entry.account_name}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div
        className="mt-4 flex justify-end gap-3 border-t pt-4"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <Button type="button" variant="outline" onClick={onClose}>
          انصراف
        </Button>
        <Button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={busy || totalAllocated === 0 || remaining < 0}
          loading={busy}
        >
          {busy ? 'در حال تخصیص…' : 'اعمال تخصیص'}
        </Button>
      </div>
    </div>
  );
}
