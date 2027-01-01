import constants from './invoiceConstants';
import { toEnDigits } from '@/lib/persian';
import { formatAmountInWords } from '@/lib/persianNumberToWords';
import { toPersianDigits } from '@/lib/formatMoney';

interface InvoiceTotalsCardProps {
  gross: number;
  discount: number;
  tax: number;
  cartons: number;
  netInvoice: number;
  totalPayable: number;
  previousBalance: number;
  freightCharges: number;
  paidAdvance: number;
  onFreightChange: (value: number) => void;
  onPaidAdvanceChange: (value: number) => void;
}

export default function InvoiceTotalsCard({
  gross,
  discount,
  tax,
  cartons,
  netInvoice,
  totalPayable,
  previousBalance,
  freightCharges,
  paidAdvance,
  onFreightChange,
  onPaidAdvanceChange,
}: InvoiceTotalsCardProps) {
  return (
    <section
      className="rounded-xl p-5"
      style={{
        background: constants.CARD_BG,
        borderRadius: constants.CARD_RADIUS,
        padding: constants.CARD_PADDING,
      }}
    >
      <div style={constants.sectionHeaderStyle}>
        <span style={constants.sectionDotStyle} />
        <h2 style={constants.sectionTitleStyle}>م활ات و جمع</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div
            className="flex items-baseline gap-2 border-b pb-2"
            style={{ borderColor: constants.SECTION_DIVIDER }}
          >
            <span className="text-sm" style={{ color: constants.MUTED }}>
              مجموع کارتن
            </span>
            <span
              className="text-lg font-bold font-mono"
              style={{ color: constants.TEXT, fontVariantNumeric: 'tabular-nums' }}
            >
              {toPersianDigits(cartons)} کارتن
            </span>
          </div>
          <div
            className="flex items-baseline gap-2 border-b pb-2"
            style={{ borderColor: constants.SECTION_DIVIDER }}
          >
            <span className="text-sm" style={{ color: constants.MUTED }}>
              جمع کل
            </span>
            <span
              className="text-lg font-bold font-mono"
              style={{ color: constants.TEXT, fontVariantNumeric: 'tabular-nums' }}
            >
              {constants.printMoney(gross)} ریال
            </span>
          </div>
          <div
            className="flex items-baseline gap-2 border-b pb-2"
            style={{ borderColor: constants.SECTION_DIVIDER }}
          >
            <span className="text-sm" style={{ color: constants.MUTED }}>
              جمع مبلغ تخفیف
            </span>
            <span
              className="text-lg font-bold font-mono"
              style={{ color: constants.TEXT, fontVariantNumeric: 'tabular-nums' }}
            >
              {constants.printMoney(discount)} ریال
            </span>
          </div>
          <div
            className="flex items-baseline gap-2 border-b pb-2"
            style={{ borderColor: constants.SECTION_DIVIDER }}
          >
            <span className="text-sm" style={{ color: constants.MUTED }}>
              جمع مبلغ افزوده (مالیات)
            </span>
            <span
              className="text-lg font-bold font-mono"
              style={{ color: constants.TEXT, fontVariantNumeric: 'tabular-nums' }}
            >
              {constants.printMoney(tax)} ریال
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm" style={{ color: constants.MUTED }}>
              جمع مبلغ حمل و غیره
            </span>
            <input
              type="text"
              dir="ltr"
              value={constants.printMoney(freightCharges)}
              onChange={e => onFreightChange(parseDigits(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono"
              style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
            />
          </div>
        </div>
        <div className="space-y-3">
          <div
            className="flex items-baseline gap-2 border-b pb-2"
            style={{ borderColor: constants.SECTION_DIVIDER }}
          >
            <span className="text-sm font-semibold" style={{ color: constants.TEXT }}>
              مبلغ این فاکتور
            </span>
            <span
              className="text-lg font-bold font-mono"
              style={{ color: constants.AMBER, fontVariantNumeric: 'tabular-nums' }}
            >
              {constants.printMoney(netInvoice)} ریال
            </span>
          </div>
          <div
            className="flex items-baseline gap-2 border-b pb-2"
            style={{ borderColor: constants.SECTION_DIVIDER }}
          >
            <span className="text-sm" style={{ color: constants.MUTED }}>
              مانده قبلی (بس)
            </span>
            <span
              className="text-lg font-bold font-mono"
              style={{ color: constants.TEXT, fontVariantNumeric: 'tabular-nums' }}
            >
              {constants.printMoney(previousBalance)} ریال
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm" style={{ color: constants.MUTED }}>
              مبلغ پرداختی / علی‌الحساب
            </span>
            <input
              type="text"
              dir="ltr"
              value={constants.printMoney(paidAdvance)}
              onChange={e => onPaidAdvanceChange(parseDigits(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono"
              style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
            />
          </div>
          <div
            className="flex items-baseline gap-2 border-t pt-2 mt-2"
            style={{ borderColor: constants.SECTION_DIVIDER }}
          >
            <span className="text-sm font-bold" style={{ color: constants.TEXT }}>
              کل قابل پرداخت (بس)
            </span>
            <span
              className="text-2xl font-bold font-mono"
              style={{ color: constants.AMBER, fontVariantNumeric: 'tabular-nums' }}
            >
              {constants.printMoney(totalPayable)} ریال
            </span>
          </div>
          <div className="mt-3 p-3 rounded-lg" style={{ background: constants.INPUT_FILL_BG }}>
            <span className="text-xs block mb-1" style={{ color: constants.MUTED }}>
              قابل پرداخت (به حروف)
            </span>
            <p
              className="text-sm font-medium font-mono leading-relaxed"
              style={{ color: constants.TEXT, wordBreak: 'break-all' }}
            >
              {formatAmountInWords(totalPayable, 'ریال')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function parseDigits(s: string): number {
  return Number(toEnDigits(s.replace(/,/g, '').replace(/'/g, ''))) || 0;
}
