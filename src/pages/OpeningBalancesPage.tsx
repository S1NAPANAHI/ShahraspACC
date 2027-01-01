import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccountsStore } from '@/stores/accountsStore';
import { useProfileStore } from '@/stores/profileStore';
import { buildPostInput, computeBalances, toLocalISODate } from '@/components/entry/entryLines';
import { postJournalEntry } from '@/lib/ipc/entries';
import { notifySuccess } from '@/lib/notify';

interface LineRow {
  account_id: string;
  amount: string;
  side: 'debit' | 'credit';
}

export default function OpeningBalancesPage() {
  const accounts = useAccountsStore(s => s.accounts);
  const profileId = useProfileStore(s => s.profile?.id ?? '');
  const loadAccounts = useAccountsStore(s => s.load);
  const navigate = useNavigate();

  const [date, setDate] = useState(() => toLocalISODate(new Date()));
  const [rows, setRows] = useState<LineRow[]>([
    { account_id: accounts[0]?.id ?? '', amount: '', side: 'debit' },
    { account_id: accounts[1]?.id ?? accounts[0]?.id ?? '', amount: '', side: 'credit' },
  ]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const currencyByAccountId = new Map(accounts.map(a => [a.id, a.currency]));
  const exponentByAccountId = new Map(accounts.map(a => [a.id, a.minor_unit_exponent]));

  const balances = useMemo(
    () => computeBalances(rows, currencyByAccountId, exponentByAccountId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, accounts]
  );

  const allBalanced =
    balances.size > 0 && Array.from(balances.values()).every(b => b.debit === b.credit);
  const filledRows = rows.filter(r => r.amount.trim() !== '').length;
  const canPost = allBalanced && filledRows >= 2 && !busy;

  const updateRow = (index: number, patch: Partial<LineRow>) => {
    setRows(prev => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    setRows(prev => [...prev, { account_id: accounts[0]?.id ?? '', amount: '', side: 'debit' }]);
  };

  const removeRow = (index: number) => {
    setRows(prev => prev.filter((_, i) => i !== index));
  };

  const handlePost = async () => {
    setBusy(true);
    setError('');
    try {
      const result = buildPostInput(rows, date, 'مانده افتتاحیه', '', allBalanced);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      await postJournalEntry({ ...result.input, profile_id: profileId });
      notifySuccess('مانده افتتاحیه ثبت شد');
      navigate('/entries');
    } catch (err) {
      setError(String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="مانده افتتاحیه" className="mx-auto max-w-4xl p-6 space-y-6">
      <header>
        <h2 className="text-xl font-semibold text-text-primary">مانده افتتاحیه</h2>
        <p className="mt-1 text-sm text-text-secondary">
          جمع بدهکار و بستانکار باید در هر ارز برابر باشد.
        </p>
      </header>

      <label className="block">
        <span className="text-sm font-medium text-text-secondary">تاریخ</span>
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="mt-1 rounded-md border border-border px-3 py-2 text-sm"
        />
      </label>

      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2">
            <select
              value={row.account_id}
              onChange={e => updateRow(i, { account_id: e.target.value })}
              className="rounded-md border border-border px-3 py-2 text-sm"
            >
              <option value="">— حساب —</option>
              {accounts.map(a => (
                <option key={a.id} value={a.id}>
                  {a.code} · {a.name}
                </option>
              ))}
            </select>
            <select
              value={row.side}
              onChange={e => updateRow(i, { side: e.target.value as 'debit' | 'credit' })}
              className="rounded-md border border-border px-3 py-2 text-sm"
            >
              <option value="debit">بدهکار</option>
              <option value="credit">بستانکار</option>
            </select>
            <input
              type="number"
              min="0"
              value={row.amount}
              onChange={e => updateRow(i, { amount: e.target.value })}
              placeholder="مبلغ (ریال)"
              className="w-40 rounded-md border border-border px-3 py-2 text-sm"
            />
            {rows.length > 2 && (
              <button type="button" onClick={() => removeRow(i)} className="text-sm text-red-600">
                حذف
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={addRow} className="rounded-md border px-3 py-2 text-sm">
          + افزودن ردیف
        </button>
        <button
          type="button"
          onClick={handlePost}
          disabled={!canPost}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy ? 'در حال ثبت...' : 'ثبت سند'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="rounded-md border px-3 py-2 text-sm"
        >
          انصراف
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </section>
  );
}
