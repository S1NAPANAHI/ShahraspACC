import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, FileText } from 'lucide-react';
import { useProfitLossStore } from '@/stores/profitLossStore';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import TableCard from '@/components/shell/TableCard';
import Button from '@/components/ui/btn';
import { JalaliDatePicker } from '@/components/ui/JalaliDatePicker';
import { renderSection } from '@/components/profitLoss/profitLossTable';
import ProfitLossSummary from '@/components/profitLoss/ProfitLossSummary';

const TOOLBAR_STYLE: React.CSSProperties = {
  background: '#282828',
  borderBottom: '1px solid #363636',
  padding: '0 16px',
  height: '56px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
};

const COUNT_STYLE: React.CSSProperties = {
  color: '#9A9A9A',
  fontSize: '12px',
  whiteSpace: 'nowrap',
};

const SECTION_CARD_STYLE: React.CSSProperties = {
  background: '#222222',
  border: '1px solid #333333',
  borderRadius: '12px',
  overflow: 'hidden',
  marginBottom: '16px',
};

const CARD_HEADER_STYLE: React.CSSProperties = {
  color: '#F2F2F2',
  fontSize: '15px',
  fontWeight: '600',
  textAlign: 'right',
};

export default function ProfitLossPage() {
  const load = useProfitLossStore(s => s.load);
  const rows = useProfitLossStore(s => s.rows);
  const loading = useProfitLossStore(s => s.loading);
  const error = useProfitLossStore(s => s.error);

  const [start, setStart] = useState<string>('');
  const [end, setEnd] = useState<string>('');

  useEffect(() => {
    void load(start === '' ? null : start, end === '' ? null : end);
  }, [load, start, end]);

  const revenueRows = useMemo(() => rows.filter(r => r.account_type === 'revenue'), [rows]);
  const expenseRows = useMemo(() => rows.filter(r => r.account_type === 'expense'), [rows]);

  const groupByCurrency = (list: typeof rows) => {
    const m = new Map<string, { total: number; exponent: number }>();
    for (const r of list) {
      const g = m.get(r.currency) ?? { total: 0, exponent: r.minor_unit_exponent };
      g.total += r.net_minor;
      m.set(r.currency, g);
    }
    return m;
  };

  const revenueByCurrency = useMemo(() => groupByCurrency(revenueRows), [revenueRows]);
  const expenseByCurrency = useMemo(() => groupByCurrency(expenseRows), [expenseRows]);

  const netByCurrency = useMemo(() => {
    const m = new Map<string, { net: number; exponent: number }>();
    const currencies = new Set([...revenueByCurrency.keys(), ...expenseByCurrency.keys()]);
    for (const c of currencies) {
      const rev = revenueByCurrency.get(c)?.total ?? 0;
      const exp = expenseByCurrency.get(c)?.total ?? 0;
      const exponent =
        revenueByCurrency.get(c)?.exponent ?? expenseByCurrency.get(c)?.exponent ?? 2;
      m.set(c, { net: rev - exp, exponent });
    }
    return m;
  }, [revenueByCurrency, expenseByCurrency]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExport = useCallback(() => {
    const header = ['کد', 'نام حساب', 'ارز', 'بدهکار', 'بستانکار', 'خالص'];
    const lines = [header.join(',')];
    for (const r of rows) {
      lines.push(
        [
          r.code,
          r.name.replace(/,/g, ' '),
          r.currency,
          r.total_debit_minor.toLocaleString('en-US'),
          r.total_credit_minor.toLocaleString('en-US'),
          r.net_minor.toLocaleString('en-US'),
        ].join(',')
      );
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `profit_loss_${start || end || 'all_periods'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [rows, start, end]);

  return (
    <CommonPageShell>
      <PageHeader
        title="سود و زیان"
        subtitle="گزارش سود و زیان دوره"
        secondaryActions={[
          <Button key="print" variant="secondary" onClick={handlePrint} title="چاپ">
            <Calendar size={16} strokeWidth={2} style={{ color: '#D4D4D4' }} aria-hidden="true" />
            چاپ
          </Button>,
          <Button key="csv" variant="secondary" onClick={handleExport} title="خروجی CSV">
            <FileText size={16} strokeWidth={2} style={{ color: '#D4D4D4' }} aria-hidden="true" />
            خروجی CSV
          </Button>,
        ]}
      />

      <TableCard
        toolbar={
          <div style={TOOLBAR_STYLE}>
            <div className="flex items-center gap-4" dir="rtl" style={{ minWidth: 0 }}>
              <div className="flex items-center gap-2" style={{ display: 'inline-flex', minWidth: 0 }}>
                <span style={{ color: '#9A9A9A', fontSize: '11px' }}>از تاریخ</span>
                <JalaliDatePicker
                  placeholder="انتخاب تاریخ"
                  value={start ? new Date(start) : null}
                  onChange={(date: Date | null) =>
                    setStart(date ? date.toISOString().slice(0, 10) : '')
                  }
                  className="w-auto"
                />
                <Calendar className="size-4" style={{ color: '#9A9A9A' }} />
              </div>
              <div className="flex items-center gap-2" style={{ display: 'inline-flex', minWidth: 0 }}>
                <span style={{ color: '#9A9A9A', fontSize: '11px' }}>تا تاریخ</span>
                <JalaliDatePicker
                  placeholder="انتخاب تاریخ"
                  value={end ? new Date(end) : null}
                  onChange={(date: Date | null) =>
                    setEnd(date ? date.toISOString().slice(0, 10) : '')
                  }
                  className="w-auto"
                />
                <Calendar className="size-4" style={{ color: '#9A9A9A' }} />
              </div>
            </div>
            <div style={COUNT_STYLE}>{rows.length} مورد</div>
          </div>
        }
      >
        {loading ? (
          <LoadingSkeleton variant="rows" rows={6} />
        ) : error ? (
          <ErrorState message={error} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="حسابی برای گزارش وجود ندارد"
            description="با تغییر بازه زمانی تلاش کنید."
          />
        ) : (
          <>
            <div style={SECTION_CARD_STYLE}>
              <div
                style={{
                  padding: '4px 16px',
                  borderBottom: '1px solid #363636',
                  ...CARD_HEADER_STYLE,
                }}
              >
                درآمدها
              </div>
              <div className="overflow-x-auto">
                {renderSection({ rows: revenueRows, label: 'جمع درآمد' })}
              </div>
            </div>
            <div style={SECTION_CARD_STYLE}>
              <div
                style={{
                  padding: '4px 16px',
                  borderBottom: '1px solid #363636',
                  ...CARD_HEADER_STYLE,
                }}
              >
                هزینه‌ها
              </div>
              <div className="overflow-x-auto">
                {renderSection({ rows: expenseRows, label: 'جمع هزینه‌ها' })}
              </div>
            </div>
            <ProfitLossSummary netByCurrency={netByCurrency} />
          </>
        )}
      </TableCard>
    </CommonPageShell>
  );
}
