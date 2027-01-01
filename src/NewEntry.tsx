import { useMemo, useState } from 'react';
import { useAccountsStore } from '@/stores/accountsStore';
import commonConstants from '@/components/shell/commonConstants';
import { useProfileStore } from '@/stores/profileStore';
import { postJournalEntry } from '@/lib/ipc/entries';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { notifyError, notifySuccess } from '@/lib/notify';
import type { AccountOption, LineRow } from '@/components/entry/entryTypes';
import { buildPostInput, computeBalances, toLocalISODate } from '@/components/entry/entryLines';
import { BalanceBar, LineRowEditor } from '@/components/entry/NewEntryLines';
import NewEntryHeader from '@/components/entries/NewEntryHeader';
import NewEntryInfoCard from '@/components/entries/NewEntryInfoCard';
import NewEntryFooter from '@/components/entries/NewEntryFooter';

interface Props {
  accounts: AccountOption[];
  onPosted: () => void;
  onCancel: () => void;
}

/**
 * New journal entry (route `/new`, plan §6.5): keyboard-first line grid,
 * live **per-currency** balance bar (D-012 — currencies never summed
 * together), Jalali date, dirty-cancel confirmation.
 * Line logic lives in `src/components/entry/` (S-032 god-module split).
 * UI split into `NewEntryHeader`/`NewEntryInfoCard`/`NewEntryFooter`
 * to stay under the god-module gate (≤300 lines).
 */
export default function NewEntry({ accounts, onPosted, onCancel }: Props) {
  const accountDetails = useAccountsStore(s => s.accounts);
  const profileId = useProfileStore(s => s.profile?.id ?? '');
  const exponentByAccountId = new Map(accountDetails.map(a => [a.id, a.minor_unit_exponent]));
  const currencyByAccountId = new Map(accountDetails.map(a => [a.id, a.currency]));
  const first = accounts[0]?.id ?? '';
  const secondId = accounts[1]?.id ?? first;
  const [date, setDate] = useState(() => toLocalISODate(new Date()));
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('');
  const [rows, setRows] = useState<LineRow[]>([
    { account_id: first, amount: '', side: 'debit' },
    { account_id: secondId, amount: '', side: 'credit' },
  ]);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const isDirty =
    description.trim() !== '' || reference.trim() !== '' || rows.some(r => r.amount.trim() !== '');

  const balances = useMemo(
    () => computeBalances(rows, currencyByAccountId, exponentByAccountId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, accountDetails]
  );

  const filledLines = rows.filter(r => r.amount.trim() !== '').length;
  const allBalanced =
    balances.size > 0 && Array.from(balances.values()).every(b => b.debit === b.credit);
  const canPost = allBalanced && filledLines >= 2;

  function update(index: number, patch: Partial<LineRow>) {
    setRows(current => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function addRow() {
    setRows(current => [...current, { account_id: first, amount: '', side: 'debit' }]);
    requestAnimationFrame(() => {
      document.getElementById(`newentry-amount-${rows.length}`)?.focus();
    });
  }

  function removeRow(index: number) {
    setRows(current => current.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    setError('');
    setSubmitError(null);

    if (!canPost) {
      setSubmitError('برای ثبت، حداقل دو ردیف و توازن بدهکار و بستانکار در هر ارز لازم است.');
      return;
    }

    const built = buildPostInput(rows, date, description, reference, allBalanced);
    if (!built.ok) {
      setError(built.error);
      return;
    }

    setBusy(true);
    try {
      await postJournalEntry({ ...built.input, profile_id: profileId });
      notifySuccess('سند ثبت شد');
      onPosted();
    } catch (err) {
      setError(String(err));
      notifyError('خطا در ثبت سند', String(err));
    } finally {
      setBusy(false);
    }
  }

  function handleCancel() {
    if (isDirty) setConfirmCancel(true);
    else onCancel();
  }

  return (
    <div
      className="min-h-screen"
      dir="rtl"
      lang="fa"
      style={{ ...commonConstants.pageTextStyle }}
    >
      <div className="max-w-5xl mx-auto px-6 py-8">
        <NewEntryHeader onCancel={handleCancel} />

        <NewEntryInfoCard
          date={date}
          setDate={setDate}
          description={description}
          setDescription={setDescription}
          reference={reference}
          setReference={setReference}
        />

        {/* Card 2: Lines table */}
        <section
          className="bg-[#121418] border border-white/10 rounded-2xl p-6 mb-6"
          style={{ borderRadius: '20px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '4px',
                background: commonConstants.AMBER,
                display: 'inline-block',
              }}
            />
            <h3
              style={{
                color: '#F4F4F5',
                fontSize: '17px',
                fontWeight: '700',
                margin: 0,
                letterSpacing: '-0.01em',
              }}
            >
              سطرهای سند
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr style={{ background: 'var(--color-surface-hover)' }}>
                    {['ردیف', 'حساب', 'مبلغ (واحد کوچک ارز)', 'طرف', ''].map((h, i) => (
                      <th key={`${h}-${i}`} className="px-2 py-2 text-start font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <LineRowEditor
                      key={index}
                      row={row}
                      index={index}
                      accounts={accounts}
                      currencyByAccountId={currencyByAccountId}
                      exponentByAccountId={exponentByAccountId}
                      onUpdate={update}
                      onRemove={removeRow}
                      onEnterAdd={addRow}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{ marginTop: '6px', display: 'flex', justifyContent: 'flex-end', gap: '6px' }}
            >
              <button
                type="button"
                onClick={addRow}
                style={{
                  background: 'transparent',
                  color: '#A1A1AA',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: '600',
                  border: '1px solid rgba(255,255,255,0.10)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 150ms',
                }}
              >
                افزودن ردیف
              </button>
            </div>

            <BalanceBar balances={balances} allBalanced={allBalanced} />
          </div>
        </section>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-md border px-3 py-2 text-sm"
            style={{
              borderColor: 'var(--color-border)',
              background: 'var(--color-error-bg)',
              color: 'var(--color-error)',
            }}
          >
            {error}
          </p>
        )}

        <NewEntryFooter
          canPost={canPost}
          busy={busy}
          handleCancel={handleCancel}
          handleSubmit={handleSubmit}
          submitError={submitError}
        />

        <ConfirmDialog
          open={confirmCancel}
          title="لغو ثبت سند"
          description="تغییرات این سند از دست می‌رود. مطمئن هستید؟"
          confirmLabel="لغو و خروج"
          onConfirm={() => {
            setConfirmCancel(false);
            onCancel();
          }}
          onCancel={() => setConfirmCancel(false)}
        />
      </div>
    </div>
  );
}
