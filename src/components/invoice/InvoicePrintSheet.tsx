import { useState } from 'react';
import constants from './invoiceConstants';
import { toPersianDigits } from '@/lib/formatMoney';
import InvoicePrintPaper from './InvoicePrintPaper';

interface Props {
  invoice: any;
  lines: any[];
  onClose: () => void;
  onPrint: () => void;
  onEdit?: () => void;
}

const pd = (value: any) => (value == null || value === '' ? '' : toPersianDigits(String(value)));

const ZOOM_STEPS = [0.75, 1, 1.25, 1.5];

const ZOOM_BTN = {
  padding: '2px 8px',
  background: '#1A1D23',
  border: '1px solid rgba(255,255,255,0.25)',
  color: '#F4F4F5',
  cursor: 'pointer' as const,
  borderRadius: '4px',
  fontSize: '13px',
} as const;

export default function InvoicePrintSheet({ invoice, lines, onClose, onPrint, onEdit }: Props) {
  const [zoom, setZoom] = useState(1);

  return (
    <>
      <style>{`
        .ipp-sheet {
          width: 210mm;
          min-height: 297mm;
          padding: 12mm 14mm;
          background: #ffffff;
          color: #000000;
          font-family: 'Vazirmatn', IRANSans, Tahoma, sans-serif;
          direction: rtl;
          font-size: 11px;
          line-height: 1.4;
          box-sizing: border-box;
        }
        .ipp-sheet table { table-layout: fixed; border-collapse: collapse; width: 100%; }
        .ipp-sheet th, .ipp-sheet td { border: 1px solid #000; margin: 0; }
        .ipp-sheet .ipp-tabular { font-variant-numeric: tabular-nums; white-space: nowrap; }
        .ipp-sheet .ipp-nowrap { white-space: nowrap; }
        @media print {
          .ipp-no-print, .ipp-no-print * { display: none !important; }
          .ipp-canvas { background: transparent !important; box-shadow: none !important; padding: 0 !important; margin: 0 !important; }
          html, body { background: #ffffff !important; margin: 0 !important; }
          .ipp-sheet {
            display: block !important;
            width: 210mm !important;
            min-height: 297mm !important;
            margin: 0 auto !important;
            background: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          @page { size: A4 portrait; margin: 0; }
        }
      `}</style>

      <div
        className="ipp-workspace"
        style={{
          minHeight: '100vh',
          background: constants.SURFACE,
          color: constants.TEXT,
          fontFamily: "'Vazirmatn Variable', Vazirmatn, system-ui, sans-serif",
        }}
      >
        {/* Preview Toolbar */}
        <div
          className="ipp-no-print"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '10px 16px',
            background: '#121418',
            borderBottom: '1px solid rgba(255,255,255,0.10)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ ...ZOOM_BTN, fontWeight: '600', padding: '6px 14px' }}
            >
              بازگشت به فاکتور
            </button>
            <span
              style={{
                fontSize: '13px',
                fontWeight: '700',
                color: '#F4F4F5',
                border: '1px solid rgba(255,255,255,0.25)',
                borderRadius: '6px',
                padding: '4px 10px',
                background: '#1A1D23',
              }}
            >
              فاکتور فروش #{pd(invoice.number)}
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              color: '#A1A1AA',
            }}
          >
            <button
              type="button"
              onClick={() => setZoom(z => ZOOM_STEPS[Math.max(0, ZOOM_STEPS.indexOf(z) - 1)])}
              style={ZOOM_BTN}
            >
              -
            </button>
            <span
              style={{ minWidth: '34px', textAlign: 'center', fontWeight: '700', color: '#F4F4F5' }}
            >
              {Math.round(zoom * 100)}٪
            </span>
            <button
              type="button"
              onClick={() =>
                setZoom(z => ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, ZOOM_STEPS.indexOf(z) + 1)])
              }
              style={ZOOM_BTN}
            >
              +
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              style={{ ...ZOOM_BTN, fontSize: '11.5px' }}
            >
              تنظیم با صفحه
            </button>
            <span
              style={{
                marginLeft: '10px',
                padding: '2px 8px',
                background: '#1A1D23',
                border: '1px solid rgba(255,255,255,0.25)',
                borderRadius: '6px',
                color: '#F4F4F5',
                fontWeight: '700',
                fontSize: '12px',
              }}
            >
              A4 عمودی
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                style={{ ...ZOOM_BTN, fontWeight: '600', padding: '6px 14px' }}
              >
                ویرایش فاکتور
              </button>
            )}
            <button
              type="button"
              onClick={onPrint}
              style={{
                background: constants.AMBER,
                color: '#0B0C0E',
                border: 'none',
                borderRadius: '6px',
                padding: '6px 16px',
                fontSize: '13px',
                fontWeight: '700',
                cursor: 'pointer' as const,
              }}
            >
              چاپ / خروجی PDF
            </button>
          </div>
        </div>

        {/* Canvas */}
        <div
          className="ipp-canvas"
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: '24px 0',
            minHeight: 'calc(100vh - 64px)',
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top center',
              width: '210mm',
            }}
          >
            <InvoicePrintPaper invoice={invoice} lines={lines} />
          </div>
        </div>
      </div>
    </>
  );
}
