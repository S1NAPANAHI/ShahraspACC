import { useCallback, useEffect, useMemo, useState } from 'react';
import { Printer, FileText } from 'lucide-react';
import { useArApAgingStore } from '@/stores/arApAgingStore';
import { JalaliDatePicker } from '@/components/ui/JalaliDatePicker';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import { isArAccount, isApAccount } from '@/components/arApAging/arApAgingConstants';
import { formatMoneyFa } from '@/lib/formatMoney';
import type { AgingRow } from '@/types';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import TableCard from '@/components/shell/TableCard';
import KpiStrip from '@/components/shell/KpiStrip';

const BUCKET_LABELS = ['جاری', '۱ تا ۳۰', '۳۱ تا ۶۰', '۶۱ تا ۹۰', '۹۰+'] as const;
const BUCKET_KEYS = ['current', '1-30', '31-60', '61-90', '90+'] as const;

function bucketAmount(row: AgingRow, key: string): number {
  return row.buckets.find(b => b.bucket === key)?.amount_minor ?? 0;
}

function AgingTable({ rows }: { rows: AgingRow[] }) {
  const thStyle = {
    padding: '10px 12px',
    textAlign: 'start' as const,
    color: '#9A9A9A',
    fontSize: '12px',
    fontWeight: 500,
    borderBottom: '1px solid #333333',
    background: '#282828',
  };
  const tdStyle = { padding: '10px 12px', color: '#F2F2F2', fontSize: '13px' };
  return (
    <div
      style={{
        background: '#222222',
        border: '1px solid #333333',
        borderRadius: '12px',
        overflow: 'hidden',
      }}
    >
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={thStyle}>کد</th>
            <th style={thStyle}>نام</th>
            <th style={thStyle}>ارز</th>
            {BUCKET_LABELS.map(l => (
              <th key={l} style={{ ...thStyle, textAlign: 'end' }}>
                {l}
              </th>
            ))}
            <th style={{ ...thStyle, textAlign: 'end' }}>جمع</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.account_id} style={{ borderBottom: '1px solid #333333' }}>
              <td style={tdStyle}>{r.account_code}</td>
              <td style={tdStyle}>{r.account_name}</td>
              <td style={tdStyle}>{r.currency}</td>
              {BUCKET_KEYS.map(k => (
                <td
                  key={k}
                  style={{ ...tdStyle, textAlign: 'end' }}
                  dir="ltr"
                >
                  {formatMoneyFa(bucketAmount(r, k), r.minor_unit_exponent)}
                </td>
              ))}
              <td style={{ ...tdStyle, textAlign: 'end', fontWeight: 600 }} dir="ltr">
                {formatMoneyFa(r.total_minor, r.minor_unit_exponent)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const NEUTRAL_STYLE: React.CSSProperties = {
  background: '#282828',
  border: '1px solid #3A3A3A',
  color: '#F2F2F2',
  height: '40px',
  padding: '0 16px',
  borderRadius: '10px',
  fontSize: '13px',
  fontWeight: '600',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  transition: 'border-color 150ms',
} as const;

export default function ArApAgingPage() {
  const load = useArApAgingStore(s => s.load);
  const rows = useArApAgingStore(s => s.rows);
  const loading = useArApAgingStore(s => s.loading);
  const error = useArApAgingStore(s => s.error);

  const [asOf, setAsOf] = useState('');

  useEffect(() => {
    void load(asOf === '' ? null : asOf);
  }, [load, asOf]);

  const reload = useCallback(() => {
    void load(asOf === '' ? null : asOf);
  }, [load, asOf]);

  const arRows = useMemo(() => rows.filter(r => isArAccount(r.account_code)), [rows]);
  const apRows = useMemo(() => rows.filter(r => isApAccount(r.account_code)), [rows]);

  const totalAr = arRows.reduce((s, r) => s + r.total_minor, 0);
  const totalAp = apRows.reduce((s, r) => s + r.total_minor, 0);
  const ar90 = arRows.reduce((s, r) => s + bucketAmount(r, '90+'), 0);
  const ap90 = apRows.reduce((s, r) => s + bucketAmount(r, '90+'), 0);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExport = useCallback(() => {
    const csv =
      'code,name,total\n' + rows.map(r => `${r.account_code},${r.account_name},${r.total_minor}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ar-ap-aging.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [rows]);

  return (
    <CommonPageShell>
      <PageHeader
        title="ساختار بدهی/دریافتنی"
        subtitle="گزارش سنی دریافتنی‌ها و پرداختنی‌ها"
        secondaryActions={[
          <button key="csv" type="button" onClick={handleExport} style={NEUTRAL_STYLE} title="خروجی CSV">
            <FileText size={16} strokeWidth={2} aria-hidden="true" />
            خروجی CSV
          </button>,
          <button key="print" type="button" onClick={handlePrint} style={NEUTRAL_STYLE} title="چاپ">
            <Printer size={16} strokeWidth={2} aria-hidden="true" />
            چاپ
          </button>,
        ]}
      />

      <div style={{ marginBottom: '16px' }}>
        <KpiStrip
          cells={[
            { label: 'کل دریافتنی', value: formatMoneyFa(totalAr, 2), variant: 'positive' },
            { label: 'کل پرداختنی', value: formatMoneyFa(totalAp, 2), variant: 'negative' },
            { label: '۹۰+ دریافتنی', value: formatMoneyFa(ar90, 2) },
            { label: '۹۰+ پرداختنی', value: formatMoneyFa(ap90, 2) },
          ]}
        />
      </div>

      <TableCard
        toolbar={
          <div
            style={{
              background: '#282828',
              borderBottom: '1px solid #363636',
              padding: '0 16px',
              height: '56px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div className="flex flex-wrap items-center gap-2" dir="ltr" style={{ minWidth: 0 }}>
              <div className="flex flex-col gap-1">
                <JalaliDatePicker
                  label="انتخاب تاریخ"
                  value={asOf === '' ? null : new Date(asOf)}
                  onChange={d => setAsOf(d ? d.toISOString().slice(0, 10) : '')}
                />
              </div>
              {asOf && (
                <button
                  type="button"
                  onClick={() => setAsOf('')}
                  style={NEUTRAL_STYLE}
                >
                  پاک کردن
                </button>
              )}
              <span
                style={{
                  color: '#9A9A9A',
                  fontSize: '12px',
                  background: '#1E1E1E',
                  border: '1px solid #3A3A3A',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  whiteSpace: 'nowrap',
                  marginLeft: 'auto',
                }}
              >
                {rows.length} مورد
              </span>
            </div>
          </div>
        }
      >
        {loading && <LoadingSkeleton />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && rows.length === 0 && <EmptyState title="داده‌ای یافت نشد" />}

        {!loading && !error && arRows.length > 0 && (
          <section style={{ marginBottom: '16px' }}>
            <h2 style={{ color: '#F2F2F2', fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>
              دریافتنی‌ها (AR)
            </h2>
            <AgingTable rows={arRows} />
          </section>
        )}
        {!loading && !error && apRows.length > 0 && (
          <section style={{ marginBottom: '16px' }}>
            <h2 style={{ color: '#F2F2F2', fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>
              پرداختنی‌ها (AP)
            </h2>
            <AgingTable rows={apRows} />
          </section>
        )}
      </TableCard>
    </CommonPageShell>
  );
}
