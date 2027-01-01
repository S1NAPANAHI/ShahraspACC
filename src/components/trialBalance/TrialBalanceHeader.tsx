import constants from './trialBalanceConstants';

interface Props {
  className?: string;
  start: string;
  end: string;
  onPrint: () => void;
  onExport: () => void;
}

export default function TrialBalanceHeader({ className, start, end, onPrint, onExport }: Props) {
  return (
    <div
      className={`mb-6 flex flex-wrap items-center justify-between gap-4 ${className ?? ''}`}
      style={{ marginBottom: '24px' }}
    >
      <div>
        <h1
          className="text-2xl font-bold"
          style={{ color: constants.TEXT, fontSize: '24px', fontWeight: '700', margin: 0 }}
        >
          تراز آزمایشی
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: constants.MUTED, fontSize: '14px', margin: '4px 0 0' }}
        >
          گزارش مانده و گردش حساب‌ها
          {start || end ? ` — ${start || '…'} تا ${end || '…'}` : ' — کل دوره'}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 ipp-no-print" dir="ltr">
        <button type="button" onClick={onExport} style={constants.ghostBtnStyle}>
          خروجی CSV
        </button>
        <button type="button" onClick={onPrint} style={constants.amberBtnStyle}>
          چاپ
        </button>
      </div>
    </div>
  );
}
