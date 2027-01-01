import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, FileText } from 'lucide-react';
import { useProfileStore } from '@/stores/profileStore';
import { useTrialBalanceStore } from '@/stores/trialBalanceStore';
import PageHeader from '@/components/shell/PageHeader';
import KpiStrip from '@/components/shell/KpiStrip';
import TrialBalanceDataTable from '@/components/trialBalance/TrialBalanceDataTable';
import TrialBalanceToolbar from '@/components/trialBalance/TrialBalanceToolbar';
import TrialBalanceBalanceStrip from '@/components/trialBalance/TrialBalanceBalanceStrip';
import Button from '@/components/ui/btn';
import constants, {
  type TrialBalanceSortBy,
} from '@/components/trialBalance/trialBalanceConstants';
import { toPersianDigits } from '@/lib/formatMoney';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';

export default function TrialBalancePage() {
  const profile = useProfileStore(s => s.profile);
  const load = useTrialBalanceStore(s => s.load);
  const rows = useTrialBalanceStore(s => s.rows);
  const loading = useTrialBalanceStore(s => s.loading);
  const error = useTrialBalanceStore(s => s.error);

  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [baseCurrency, setBaseCurrency] = useState('');
  const [sortBy, setSortBy] = useState<TrialBalanceSortBy | null>('code');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const currencies = useMemo(() => {
    const set = new Set<string>(profile ? [profile.currency] : []);
    for (const row of rows) set.add(row.currency);
    return [...set];
  }, [rows, profile]);

  useEffect(() => {
    void load(
      start === '' ? null : start,
      end === '' ? null : end,
      baseCurrency === '' ? null : baseCurrency
    );
  }, [load, start, end, baseCurrency]);

  const reload = useCallback(() => {
    void load(
      start === '' ? null : start,
      end === '' ? null : end,
      baseCurrency === '' ? null : baseCurrency
    );
  }, [load, start, end, baseCurrency]);

  const sortedRows = useMemo(() => {
    if (!sortBy) return rows;
    const factor = sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = (a as unknown as Record<string, unknown>)[sortBy];
      const bv = (b as unknown as Record<string, unknown>)[sortBy];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * factor;
      return String(av).localeCompare(String(bv), 'fa') * factor;
    });
  }, [rows, sortBy, sortDir]);

  const handleSort = useCallback(
    (key: TrialBalanceSortBy) => {
      if (sortBy === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
      else {
        setSortBy(key);
        setSortDir('asc');
      }
    },
    [sortBy]
  );

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExport = useCallback(() => {
    const header = [
      'کد',
      'نام',
      'ارز',
      'مانده افتتاحیه',
      'گردش بدهکار',
      'گردش بستانکار',
      'خالص',
      'مانده پایانی',
    ];
    const lines = [header.join(',')];
    for (const row of rows) {
      lines.push(
        [
          row.code,
          row.name.replace(/,/g, ' '),
          row.currency,
          constants.money(row.opening_minor, row.minor_unit_exponent),
          constants.money(row.total_debit_minor, row.minor_unit_exponent),
          constants.money(row.total_credit_minor, row.minor_unit_exponent),
          constants.money(row.total_debit_minor - row.total_credit_minor, row.minor_unit_exponent),
          constants.money(
            row.opening_minor + row.total_debit_minor - row.total_credit_minor,
            row.minor_unit_exponent
          ),
        ].join(',')
      );
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `تراز_آزمایشی_${start || end || 'کل_دوره'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [rows, start, end]);

  const summaries = useMemo(() => {
    const byCurrency = new Map<
      string,
      { debit: number; credit: number; exponent: number }
    >();
    for (const row of rows) {
      const entry = byCurrency.get(row.currency) ?? {
        debit: 0,
        credit: 0,
        exponent: row.minor_unit_exponent,
      };
      entry.debit += row.total_debit_minor;
      entry.credit += row.total_credit_minor;
      byCurrency.set(row.currency, entry);
    }
    return Array.from(byCurrency.entries());
  }, [rows]);

  const accountCount = rows.length;
  const currencyCount = summaries.length;
  const balancedCount = summaries.filter(([, s]) => s.debit === s.credit).length;
  const subtitle =
    'گزارش مانده و گردش حساب‌ها' +
    (start || end ? ` — ${start || '…'} تا ${end || '…'}` : ' — کل دوره');

  return (
    <div
      className="min-h-screen"
      dir="rtl"
      lang="fa"
      style={{
        color: constants.TEXT,
        minHeight: '100vh',
        fontFamily: "'Vazirmatn Variable', Vazirmatn, system-ui, sans-serif",
      }}
    >
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-4">
        <style>{`
          @media print {
            body { background: #ffffff !important; color: #000000 !important; margin: 0; }
            .ipp-no-print { display: none !important; }
            .ipp-sheet { width: 210mm; min-height: 297mm; margin: 0 auto; background: #ffffff !important; color: #000000 !important; box-shadow: none !important; font-size: 11px; padding: 12mm 14mm; box-sizing: border-box; }
            @page { size: A4 portrait; margin: 0; }
          }
        `}</style>
        <div className="ipp-sheet">
          <PageHeader
            title="تراز آزمایشی"
            subtitle={subtitle}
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

          <div style={{ marginBottom: '16px' }}>
            <KpiStrip
              cells={[
                { label: 'تعداد حساب‌ها', value: toPersianDigits(accountCount) },
                { label: 'تعداد ارزها', value: toPersianDigits(currencyCount) },
                {
                  label: 'ارزهای متوازن',
                  value: toPersianDigits(balancedCount),
                  variant: 'positive',
                },
                {
                  label: 'ارزهای نامتوازن',
                  value: toPersianDigits(currencyCount - balancedCount),
                  variant: currencyCount - balancedCount > 0 ? 'negative' : 'default',
                },
              ]}
            />
          </div>

          <div className="ipp-no-print">
            <div className="bg-[#222222] border border-[#333333] rounded-[12px] overflow-hidden">
              <TrialBalanceToolbar
                start={start}
                end={end}
                baseCurrency={baseCurrency}
                currencies={currencies}
                onStartChange={setStart}
                onEndChange={setEnd}
                onBaseCurrencyChange={setBaseCurrency}
                onClear={reload}
                count={rows.length}
              />
              <TrialBalanceBalanceStrip summaries={summaries} />
              <div className="overflow-x-auto">
                {loading ? (
                  <LoadingSkeleton variant="rows" rows={6} />
                ) : error ? (
                  <ErrorState message={error} onRetry={reload} />
                ) : sortedRows.length === 0 ? (
                  <EmptyState
                    title="حسابی برای گزارش وجود ندارد"
                    description="با تغییر بازه زمانی یا فیلترها تلاش کنید."
                  />
                ) : (
                  <TrialBalanceDataTable
                    rows={sortedRows}
                    sortBy={sortBy}
                    sortDir={sortDir}
                    onSort={handleSort}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
