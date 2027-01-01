import constants from './invoiceConstants';

interface InvoiceFooterCardProps {
  deliverer: string;
  issuerCode: string;
  onDelivererChange: (value: string) => void;
  onIssuerCodeChange: (value: string) => void;
}

export default function InvoiceFooterCard({
  deliverer,
  issuerCode,
  onDelivererChange,
  onIssuerCodeChange,
}: InvoiceFooterCardProps) {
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
        <h2 style={constants.sectionTitleStyle}>فوتر و امضاها</h2>
      </div>
      <div className="flex justify-between items-baseline">
        <div>
          <span className="text-xs" style={{ color: constants.MUTED }}>
            تحویل دهنده
          </span>
          <input
            type="text"
            value={deliverer}
            onChange={e => onDelivererChange(e.target.value)}
            className="w-48 px-3 py-2 text-sm"
            style={constants.inputStyle}
          />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            کد صادر کننده
          </span>
          <input
            type="text"
            dir="ltr"
            value={issuerCode}
            onChange={e => onIssuerCodeChange(e.target.value)}
            className="w-24 px-3 py-2 text-sm font-mono"
            style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
          />
        </div>
        <span className="text-xs" style={{ color: constants.MUTED }}>
          مطابق
        </span>
      </div>
      <div className="mt-6 flex items-baseline gap-2">
        <span className="text-xs" style={{ color: constants.MUTED }}>
          مهر و امضای مشتری
        </span>
        <div
          className="flex-1 h-20 border border-dashed rounded"
          style={{ borderColor: 'rgba(255,255,255,0.10)' }}
        />
      </div>
    </section>
  );
}
