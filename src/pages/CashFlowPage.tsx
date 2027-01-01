import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar } from 'lucide-react';
import type { CashFlowRow } from '@/types';
import { useCashFlowState } from '@/stores/cashFlowStore';
import { formatMoneyFa, toPersianDigits } from '@/lib/formatMoney';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import FilterSelect from '@/components/shell/FilterSelect';
import Button from '@/components/ui/btn';
import { DateInput } from '@/components/ui/DateInput';

const CATEGORY_ORDER: ('operating' | 'investing' | 'financing')[] = [
  'operating',
  'investing',
  'financing',
];

const CATEGORY_LABELS: Record<string, string> = {
  operating: 'عملیاتی',
  investing: 'سرمایه‌گذاری',
  financing: 'مالی',
};

const thStyle = {
  padding: '8px 16px',
  textAlign: 'right' as const,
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

const CARD_HEADER_STYLE: React.CSSProperties = {
  color: '#F2F2F2',
  fontSize: '15px',
  fontWeight: '600',
  textAlign: 'right',
} as const;

const SUMMARY_STYLE: React.CSSProperties = {
  background: '#222222',
  border: '1px solid #333333',
  borderRadius: '12px',
  padding: '20px',
} as const;

export default function CashFlowPage() {
  const load = useCashFlowState(s => s.load);
  const rows = useCashFlowState(s => s.rows);
  const loading = useCashFlowState(s => s.loading);
  const error = useCashFlowState(s => s.error);

  const [start, setStart] = useState<string>('');
  const [end, setEnd] = useState<string>('');

  useEffect(() => {
    void load(start === '' ? null : start, end === '' ? null : end);
  }, [load, start, end]);

  const byCategory = useMemo(() => {
    const map = new Map<string, CashFlowRow[]>();
    for (const row of rows) {
      const bucket = map.get(row.category) ?? [];
      bucket.push(row);
      map.set(row.category, bucket);
    }
    return map;
  }, [rows]);

  const grandTotal = useMemo(() => rows.reduce((s, row) => s + row.net_minor, 0), [rows]);
  const exponent = rows[0]?.minor_unit_exponent ?? 2;

  const money = (minor: number) => formatMoneyFa(minor, exponent);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const accountOptions = [
    { value: '', label: 'همه حساب‌ها' },
  ];

  return (
    <CommonPageShell>
      <PageHeader
        title="جریان نقدی"
        subtitle="گزارش جریان نقدی دوره"
        secondaryActions={[
          <Button key="print" variant="secondary" onClick={handlePrint} title="چاپ">
            <Calendar size={16} strokeWidth={2} style={{ color: '#D4D4D4' }} aria-hidden="true" />
            چاپ
          </Button>,
        ]}
      />

      {/* Docked toolbar: single clean row, controls on right, count on left */}
      <div style={TOOLBAR_STYLE}>
        <div className="flex items-center gap-4" dir="rtl" style={{ minWidth: 0 }}>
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
            value=""
            options={accountOptions}
            onChange={() => {}}
          />
        </div>
        <div style={COUNT_STYLE}>{toPersianDigits(rows.length)} مورد</div>
      </div>

      {loading ? (
        <LoadingSkeleton variant="rows" rows={6} />
      ) : error ? (
        <ErrorState message={error} />
      ) : rows.length === 0 ? (
        <EmptyState title="ردیفی برای گزارش وجود ندارد" description="با تغییر بازه زمانی تلاش کنید." />
      ) : (
        <>
          {CATEGORY_ORDER.map(category => {
            const categoryRows = byCategory.get(category) ?? [];
            if (categoryRows.length === 0) return null;
            const categoryTotal = categoryRows.reduce((s, row) => s + row.net_minor, 0);
            return (
              <div key={category} style={{ ...CARD_STYLE, marginBottom: '16px' }}>
                <div
                  style={{
                    ...CARD_HEADER_STYLE,
                    padding: '4px 16px',
                    borderBottom: '1px solid #363636',
                  }}
                >
                  {CATEGORY_LABELS[category]}
                </div>
                <div className="overflow-x-auto">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={{ ...thStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>کد</th>
                        <th style={{ ...thStyle, textAlign: 'right' }}>نام</th>
                        <th style={{ ...thStyle, textAlign: 'center' }}>ارز</th>
                        <th style={{ ...thStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>ورود</th>
                        <th style={{ ...thStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>خروج</th>
                        <th style={{ ...thStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>خالص</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categoryRows.map(row => (
                        <tr
                          key={row.account_id}
                          style={{ borderBottom: '1px solid #2E2E2E', background: '#222222' }}
                        >
                          <td style={{ ...tdStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>{row.code}</td>
                          <td style={{ ...tdStyle, textAlign: 'right' }}>{row.name}</td>
                          <td style={{ ...tdStyle, textAlign: 'center' }}>{row.currency}</td>
                          <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }} dir="ltr">{money(row.inflow_minor)}</td>
                          <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }} dir="ltr">{money(row.outflow_minor)}</td>
                          <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600, whiteSpace: 'nowrap' }} dir="ltr">{money(row.net_minor)}</td>
                        </tr>
                      ))}
                      <tr style={{ background: '#282828', borderTop: '1px solid #3A3A3A' }}>
                        <td colSpan={3} style={{ ...tdStyle, textAlign: 'right', fontWeight: 600 }}>
                          جمع {CATEGORY_LABELS[category]}
                        </td>
                        <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }} dir="ltr">{money(categoryRows.reduce((s, row) => s + row.inflow_minor, 0))}</td>
                        <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }} dir="ltr">{money(categoryRows.reduce((s, row) => s + row.outflow_minor, 0))}</td>
                        <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600, whiteSpace: 'nowrap' }} dir="ltr">{money(categoryTotal)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
          <div style={SUMMARY_STYLE}>
            <div style={{ color: '#9A9A9A', fontSize: '13px', fontWeight: 500, textAlign: 'right', marginBottom: '8px' }}>
              خالص جریان نقدی (ورود − خروج)
            </div>
            <div
              style={{
                color: grandTotal >= 0 ? '#34D399' : '#F87171',
                fontSize: '20px',
                fontWeight: 700,
                fontVariantNumeric: 'tabular-nums',
                textAlign: 'right',
              }}
              dir="rtl"
            >
              {money(grandTotal)}
            </div>
          </div>
        </>
      )}
    </CommonPageShell>
  );
}
