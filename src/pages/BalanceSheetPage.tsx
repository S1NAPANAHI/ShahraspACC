import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar } from 'lucide-react';
import { useBalanceSheetStore } from '@/stores/balanceSheetStore';
import { useProfitLossStore } from '@/stores/profitLossStore';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import PageHeader from '@/components/shell/PageHeader';
import Button from '@/components/ui/btn';
import { JalaliDatePicker } from '@/components/ui/JalaliDatePicker';
import BalanceSheetTable from '@/components/balanceSheet/BalanceSheetTable';
import BalanceSheetSummary from '@/components/balanceSheet/BalanceSheetSummary';
import { buildBalanceSheetView } from '@/components/balanceSheet/balanceSheetMath';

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

const CARD_STYLE: React.CSSProperties = {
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

const EQUATION_CARD_STYLE: React.CSSProperties = {
  background: '#222222',
  border: '1px solid #333333',
  borderRadius: '12px',
  padding: '20px',
  marginTop: '16px',
};

const EQUATION_HEADER_STYLE: React.CSSProperties = {
  color: '#F2F2F2',
  fontSize: '15px',
  fontWeight: '600',
  textAlign: 'right',
  marginBottom: '8px',
};

const EQUATION_SUBTITLE_STYLE: React.CSSProperties = {
  color: '#9A9A9A',
  fontSize: '12px',
  textAlign: 'right',
  marginBottom: '12px',
};

const EQUATION_NOTE_STYLE: React.CSSProperties = {
  color: '#8A8A8A',
  fontSize: '12px',
  textAlign: 'right',
  marginTop: '12px',
};

export default function BalanceSheetPage() {
  const loadBalanceSheet = useBalanceSheetStore(s => s.load);
  const bsRows = useBalanceSheetStore(s => s.rows);
  const bsLoading = useBalanceSheetStore(s => s.loading);
  const bsError = useBalanceSheetStore(s => s.error);

  const loadProfitLoss = useProfitLossStore(s => s.load);
  const plRows = useProfitLossStore(s => s.rows);
  const plLoading = useProfitLossStore(s => s.loading);
  const plError = useProfitLossStore(s => s.error);

  const [asOf, setAsOf] = useState('');

  useEffect(() => {
    const cutoff = asOf === '' ? null : asOf;
    void loadBalanceSheet(cutoff);
    void loadProfitLoss(null, cutoff);
  }, [loadBalanceSheet, loadProfitLoss, asOf]);

  const view = useMemo(() => buildBalanceSheetView(bsRows, plRows), [bsRows, plRows]);
  const loading = bsLoading || plLoading;
  const error = bsError || plError;
  const empty = !loading && !error && bsRows.length === 0 && plRows.length === 0;

  const tableBlocks = (kind: 'asset' | 'liability' | 'equity') =>
    view.blocks.map((b) => ({
      currency: b.currency,
      exponent: b.exponent,
      rows:
        kind === 'asset'
          ? b.assets
          : kind === 'liability'
          ? b.liabilities
          : b.equity,
      total:
        kind === 'asset'
          ? b.assetTotal
          : kind === 'liability'
          ? b.liabilityTotal
          : b.equityTotal,
    }));

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  return (
    <div
      className="min-h-screen"
      dir="rtl"
      lang="fa"
      style={{
        color: '#F2F2F2',
        minHeight: '100vh',
        fontFamily: "'Vazirmatn Variable', Vazirmatn, system-ui, sans-serif",
      }}
    >
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-4">
        <style>{`
          @media print {
            @page { size: A4 portrait; margin: 12mm; }
            body { background: #ffffff !important; }
            .ipp-no-print { display: none !important; }
            .ipp-sheet {
              background: #ffffff !important;
              color: #000000 !important;
              border: none !important;
              border-radius: 0 !important;
              box-shadow: none !important;
              padding: 0 !important;
            }
            .ipp-sheet * { color: #000000 !important; }
          }
        `}</style>

        <PageHeader
          title="ترازنامه کلی"
          subtitle={
            'موجودی حساب‌ها و حقوق صاحبان سرمایه تا' +
            (asOf ? ` ${asOf}` : ' همه تاریخ‌ها')
          }
          secondaryActions={[
            <Button key="print" variant="secondary" onClick={handlePrint} title="چاپ">
              <Calendar size={16} strokeWidth={2} style={{ color: '#D4D4D4' }} aria-hidden="true" />
              چاپ
            </Button>,
          ]}
        />

        {/* Docked toolbar: single h-14 row, controls on right, note on left */}
        <div style={TOOLBAR_STYLE}>
          <div className="flex items-center gap-4" dir="ltr" style={{ minWidth: 0 }}>
            <div className="flex items-center gap-2" style={{ display: 'inline-flex', minWidth: 0 }}>
              <span style={{ color: '#9A9A9A', fontSize: '11px' }}>تا تاریخ</span>
              <JalaliDatePicker
                placeholder="انتخاب تاریخ"
                value={asOf ? new Date(asOf) : null}
                onChange={(date: Date | null) => setAsOf(date ? date.toISOString().slice(0, 10) : '')}
                className="w-auto"
              />
              <Calendar className="size-4" style={{ color: '#9A9A9A' }} />
            </div>
          </div>
          <div style={COUNT_STYLE}>خالی برای همه تاریخ‌ها.</div>
        </div>

        {loading ? (
          <LoadingSkeleton variant="rows" rows={6} />
        ) : error ? (
          <ErrorState message={error} />
        ) : empty ? (
          <EmptyState
            title="حسابی برای گزارش وجود ندارد"
            description="با تغییر تاریخ انتخاب‌شده تلاش کنید."
          />
        ) : (
          <>
            {(['asset', 'liability', 'equity'] as const).map(kind => {
              const label = kind === 'asset' ? 'دارایی‌ها' : kind === 'liability' ? 'بدهی‌ها' : 'حقوق مالکین';
              return (
                <div key={kind} style={CARD_STYLE}>
                  <div
                    style={{
                      padding: '4px 16px',
                      borderBottom: '1px solid #363636',
                      ...CARD_HEADER_STYLE,
                    }}
                  >
                    {label}
                  </div>
                  <div className="overflow-x-auto">
                    <BalanceSheetTable kind={kind} blocks={tableBlocks(kind)} />
                  </div>
                </div>
              );
            })}

            <div style={EQUATION_CARD_STYLE}>
              <div style={EQUATION_HEADER_STYLE}>بررسی معادله حسابداری</div>
              <div style={EQUATION_SUBTITLE_STYLE}>
                مبالغ به ارز هر سبد محاسبه می‌شوند؛ سبدهای مختلف با هم جمع نمی‌شوند. سود (زیان) تجمیعی
                تا تاریخ از گزارش سود و زیان اضافه می‌شود.
              </div>
              <BalanceSheetSummary blocks={view.blocks} />
              <div style={EQUATION_NOTE_STYLE}>
                جمع هر بخش به‌تفصیل در بالای جدول‌ها و معادله هر ارز در بخش «بررسی معادله حسابداری»
                مشاهده شود؛ مبالغ مختلف ارز با هم جمع‌بندی نشده‌اند.
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
