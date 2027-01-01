import constants from './invoiceConstants';

interface InvoiceStickyActionsProps {
  onCancel: () => void;
  onPrintPreview: () => void;
  onIssue: () => void;
  busy: boolean;
  isEditing: boolean;
}

const ghostBtnStyle = (color: string) =>
  ({
    background: 'transparent',
    color,
    borderRadius: '8px',
    padding: '10px 24px',
    fontSize: '14px',
    fontWeight: '600',
    border: '1px solid rgba(255,255,255,0.10)',
    cursor: 'pointer',
    transition: 'color 150ms, border-color 150ms',
  }) as const;

const issueBtnStyle = {
  ...constants.amberBtnStyle,
  padding: '10px 28px',
  fontSize: '14px',
  fontWeight: '700',
} as const;

export default function InvoiceStickyActions({
  onCancel,
  onPrintPreview,
  onIssue,
  busy,
  isEditing,
}: InvoiceStickyActionsProps) {
  return (
    <section
      className="mt-auto pt-6 rounded-xl"
      style={{
        background: constants.CARD_BG,
        borderRadius: constants.CARD_RADIUS,
        padding: constants.CARD_PADDING,
      }}
    >
      <div className="flex flex-col lg:flex-row items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            style={{
              ...ghostBtnStyle(constants.MUTED),
              borderColor: busy ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.25)',
              opacity: busy ? 0.5 : 1,
              cursor: busy ? 'not-allowed' : 'pointer',
            }}
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={onPrintPreview}
            disabled={busy}
            style={{
              ...ghostBtnStyle(constants.AMBER),
              borderColor: 'rgba(245,158,11,0.45)',
              opacity: busy ? 0.5 : 1,
              cursor: busy ? 'not-allowed' : 'pointer',
            }}
          >
            پیش‌نمایش چاپ
          </button>
        </div>
        <button
          type="button"
          onClick={onIssue}
          disabled={busy}
          style={{
            ...issueBtnStyle,
            background: busy ? '#B45309' : constants.AMBER,
            opacity: busy ? 0.6 : 1,
            cursor: busy ? 'not-allowed' : 'pointer',
          }}
        >
          {busy ? 'در حال صدور…' : isEditing ? 'ذخیره تغییرات' : 'ثبت و صدور فاکتور'}
        </button>
      </div>
    </section>
  );
}
