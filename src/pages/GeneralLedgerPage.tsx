import { useCallback, useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { useAccountsStore } from '@/stores/accountsStore';
import { useGeneralLedgerStore } from '@/stores/generalLedgerStore';
import { formatMoneyFa, toPersianDigits } from '@/lib/formatMoney';
import { formatJalali } from '@/components/ui/jalali';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import FilterSelect from '@/components/shell/FilterSelect';
import Button from '@/components/ui/btn';
import { DateInput } from '@/components/ui/DateInput';

const thStyle = {
  padding: '8px 16px',
  textAlign: 'start' as const,
  color: '#9A9A9A',
  fontSize: '12px',
  fontWeight: 600,
  borderBottom: '1px solid #363636',
  background: '#262626',
} as const;

const tdStyle = {
  padding: '8px 16px',
  color: '#F2F2F2',
  fontSize: '13px',
} as const;

const TOOLBAR_STYLE: React.CSSProperties = {
  background: '#282828',
  borderBottom: '1px solid #363636',
  padding: '0 16px',
  height: '56px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
} as const;

const COUNT_STYLE: React.CSSProperties = {
  color: '#9A9A9A',
  fontSize: '12px',
  whiteSpace: 'nowrap',
} as const;

const CARD_STYLE: React.CSSProperties = {
  background: '#222222',
  border: '1px solid #333333',
  borderRadius: '12px',
  overflow: 'hidden',
} as const;

const SUMMARY_STYLE: React.CSSProperties = {
  background: '#222222',
  border: '1px solid #333333',
  borderRadius: '12px',
  padding: '12px 16px',
  marginTop: '16px',
  color: '#F2F2F2',
  fontSize: '13px',
  fontWeight: 600,
  textAlign: 'end',
} as const;

export default function GeneralLedgerPage() {
  const loadAccounts = useAccountsStore(s => s.load);
  const accounts = useAccountsStore(s => s.accounts);
  const load = useGeneralLedgerStore(s => s.load);
  const rows = useGeneralLedgerStore(s => s.rows);
  const loading = useGeneralLedgerStore(s => s.loading);
  const error = useGeneralLedgerStore(s => s.error);

  const [accountId, setAccountId] = useState<string | null>(null);
  const [start, setStart] = useState<string>('');
  const [end, setEnd] = useState<string>('');

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  useEffect(() => {
    void load(accountId, start === '' ? null : start, end === '' ? null : end);
  }, [load, accountId, start, end]);

  const money = (minor: number) => formatMoneyFa(minor, 2);
  const runningTotal = rows.reduce((s, r) => s + r.debit_minor - r.credit_minor, 0);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const accountOptions = [
    { value: '', label: 'همه حساب‌ها' },
    ...accounts.map(a => ({ value: a.id, label: `${a.code} — ${a.name}` })),
  ];

  return (
    <CommonPageShell>
      <PageHeader
        title="دفتر کل"
        subtitle="رکوردهای حسابداری با مانده"
        secondaryActions={[
          <Button key="print" variant="secondary" onClick={handlePrint} title="چاپ">
            <Calendar size={16} strokeWidth={2} style={{ color: '#D4D4D4' }} aria-hidden="true" />
            چاپ
          </Button>,
        ]}
      />

      {/* Docked toolbar: single clean row, controls on right, count on left */}
      <div style={TOOLBAR_STYLE}>
        {/* Right cluster (dir=ltr → flex-start = right edge in RTL context): dates first, then account */}
        <div className="flex items-center gap-4" dir="ltr" style={{ minWidth: 0 }}>
          <div className="flex items-center gap-2" style={{ display: 'inline-flex', minWidth: 0 }}>
            <span style={{ color: '#9A9A9A', fontSize: '11px' }}>از تاریخ</span>
            <DateInput
              label=""
              value={start ? new Date(start) : null}
              onChange={(d: Date | null) => setStart(d ? d.toISOString().slice(0, 10) : '')}
            />
          </div>
          <div className="flex items-center gap-2" style={{ display: 'inline-flex', minWidth: 0 }}>
            <span style={{ color: '#9A9A9A', fontSize: '11px' }}>تا تاریخ</span>
            <DateInput
              label=""
              value={end ? new Date(end) : null}
              onChange={(d: Date | null) => setEnd(d ? d.toISOString().slice(0, 10) : '')}
            />
          </div>
          <FilterSelect
            label="حساب"
            value={accountId ?? ''}
            options={accountOptions}
            onChange={v => setAccountId(v || null)}
          />
        </div>
        {/* Left cluster: count badge, plain text */}
        <div style={COUNT_STYLE}>{toPersianDigits(rows.length)} مورد</div>
      </div>

      {loading ? (
        <LoadingSkeleton variant="rows" rows={6} />
      ) : error ? (
        <ErrorState message={error} />
      ) : rows.length === 0 ? (
        <EmptyState title="رکوردی برای گزارش وجود ندارد" description="با تغییر فیلترها یا بازه زمانی تلاش کنید." />
      ) : (
        <>
          <div style={CARD_STYLE}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>تاریخ</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>شرح</th>
                  <th style={{ ...thStyle, textAlign: 'center' }}>حساب</th>
                  <th style={{ ...thStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>بدهکار</th>
                  <th style={{ ...thStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>بستانکار</th>
                  <th style={{ ...thStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>مانده جاری</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={`${r.entry_id}-${r.date}`} style={{ borderBottom: '1px solid #333333' }}>
                    <td style={{ ...tdStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>{formatJalali(new Date(r.date))}</td>
                    <td style={{ ...tdStyle, textAlign: 'right' }}>{r.description}</td>
                    <td style={{ ...tdStyle, textAlign: 'center' }}>{r.account_code}</td>
                    <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }} dir="ltr">{r.debit_minor ? money(r.debit_minor) : '—'}</td>
                    <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }} dir="ltr">{r.credit_minor ? money(r.credit_minor) : '—'}</td>
                    <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600, whiteSpace: 'nowrap' }} dir="ltr">{r.running_balance_minor ? money(r.running_balance_minor) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={SUMMARY_STYLE}>
            مجموع بدهکار: {money(rows.reduce((s, r) => s + r.debit_minor, 0))} · مجموع بستانکار:{' '}
            {money(rows.reduce((s, r) => s + r.credit_minor, 0))} · مانده انتهایی:{' '}
            {money(runningTotal)}
          </div>
        </>
      )}
    </CommonPageShell>
  );
}
