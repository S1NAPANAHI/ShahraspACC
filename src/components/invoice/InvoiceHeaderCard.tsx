import JalaliDatePicker from '@/components/forms/JalaliDatePicker';
import constants from './invoiceConstants';

interface InvoiceHeaderCardProps {
  invoiceNumber: string;
  posCode: string;
  invoiceDate: string;
  dispatchTime: string;
  secondaryRef: string;
  seller: string;
  issuerCode: string;
  onInvoiceNumberChange: (value: string) => void;
  onPosCodeChange: (value: string) => void;
  onInvoiceDateChange: (value: string) => void;
  onDispatchTimeChange: (value: string) => void;
  onSecondaryRefChange: (value: string) => void;
  onSellerChange: (value: string) => void;
  onIssuerCodeChange: (value: string) => void;
}

export default function InvoiceHeaderCard({
  invoiceNumber,
  posCode,
  invoiceDate,
  dispatchTime,
  secondaryRef,
  seller,
  issuerCode,
  onInvoiceNumberChange,
  onPosCodeChange,
  onInvoiceDateChange,
  onDispatchTimeChange,
  onSecondaryRefChange,
  onSellerChange,
  onIssuerCodeChange,
}: InvoiceHeaderCardProps) {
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
        <h2 style={constants.sectionTitleStyle}>فاکتور فروش</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            شماره فاکتور *
          </span>
          <input
            type="text"
            dir="ltr"
            value={invoiceNumber}
            onChange={e => onInvoiceNumberChange(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono"
            style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            کد صندوق
          </span>
          <input
            type="text"
            dir="ltr"
            value={posCode}
            onChange={e => onPosCodeChange(e.target.value)}
            className="w-full px-3 py-2 text-sm"
            style={constants.inputStyle}
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            تاریخ *
          </span>
          <JalaliDatePicker
            id="invoice-date"
            label="تاریخ فاکتور"
            value={invoiceDate ? new Date(`${invoiceDate}T00:00:00`) : null}
            onChange={(d: Date | null) =>
              onInvoiceDateChange(d ? new Date(d).toISOString().slice(0, 10) : '')
            }
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            ساعت بارگیری
          </span>
          <input
            type="time"
            value={dispatchTime}
            onChange={e => onDispatchTimeChange(e.target.value)}
            className="w-full px-3 py-2 text-sm"
            style={constants.inputStyle}
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            شماره مرجع / عطف
          </span>
          <input
            type="text"
            dir="ltr"
            value={secondaryRef}
            onChange={e => onSecondaryRefChange(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono"
            style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            فروشنده
          </span>
          <input
            type="text"
            value={seller}
            onChange={e => onSellerChange(e.target.value)}
            className="w-full px-3 py-2 text-sm"
            style={constants.inputStyle}
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            کد صادر کننده
          </span>
          <input
            type="text"
            dir="ltr"
            value={issuerCode}
            onChange={e => onIssuerCodeChange(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono"
            style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
          />
        </div>
      </div>
    </section>
  );
}
