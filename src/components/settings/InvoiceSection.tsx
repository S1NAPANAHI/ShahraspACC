import { useCallback } from 'react';
import { useSetting } from './useSetting';
import { SectionSaveBar } from './SectionSaveBar';

const CONTROL_STYLE: React.CSSProperties = {
  background: '#1E1E1E',
  color: '#F4F5F7',
  border: '1px solid transparent',
  borderRadius: '10px',
  paddingInline: '12px',
  height: '42px',
  fontSize: '14px',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
  textAlign: 'right',
  width: '100%',
};

const SELECT_STYLE: React.CSSProperties = {
  ...CONTROL_STYLE,
  appearance: 'none',
  paddingInlineEnd: '36px',
  cursor: 'pointer',
};

const WRAPPER_STYLE: React.CSSProperties = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  width: '100%',
};

const CHEVRON_STYLE: React.CSSProperties = {
  position: 'absolute',
  insetInlineEnd: '12px',
  pointerEvents: 'none',
  color: 'var(--fs-text-muted)',
  display: 'flex',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  color: 'var(--fs-text-secondary)',
  fontSize: '13px',
  fontWeight: 500,
};

const HELPER_STYLE: React.CSSProperties = {
  margin: '8px 0 0',
  color: 'var(--fs-text-muted)',
  fontSize: '12px',
  lineHeight: 1.7,
};

const Chevron = () => (
  <svg viewBox="0 0 20 20" fill="none" width="16" height="16" aria-hidden="true">
    <path
      d="M5 7.5 10 12.5 15 7.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface InvoiceSectionProps {
  profile: { id: string };
}

export default function InvoiceSection({ profile }: InvoiceSectionProps) {
  const template = useSetting('invoice:template', profile.id, 'استاندارد');
  const printFormat = useSetting('invoice:print_format', profile.id, 'A4');

  const handleSave = useCallback(() => {
    template.save();
    printFormat.save();
  }, [template, printFormat]);

  const handleReset = useCallback(() => {
    template.reset();
    printFormat.reset();
  }, [template, printFormat]);

  const anyPending = template.pending || printFormat.pending;
  const anyError = template.error || printFormat.error;
  const anyDirty = template.dirty || printFormat.dirty;
  const anySaved = template.saved && printFormat.saved;

  return (
    <section dir="rtl" id="settings-invoice">
      <div className="space-y-3">
        <div>
          <label htmlFor="inv-template" style={LABEL_STYLE}>
            قالب فاکتور
          </label>
          <div style={WRAPPER_STYLE}>
            <select
              id="inv-template"
              value={template.value}
              onChange={e => template.setValue(e.target.value)}
              style={SELECT_STYLE}
            >
              <option value="استاندارد">استاندارد</option>
              <option value="کوتاه">کوتاه</option>
              <option value="تفصیلی">تفصیلی</option>
            </select>
            <span style={CHEVRON_STYLE}>
              <Chevron />
            </span>
          </div>
        </div>
        <div>
          <label htmlFor="inv-print" style={LABEL_STYLE}>
            فرمت چاپ
          </label>
          <div style={WRAPPER_STYLE}>
            <select
              id="inv-print"
              value={printFormat.value}
              onChange={e => printFormat.setValue(e.target.value)}
              style={SELECT_STYLE}
            >
              <option value="A4">
                <span dir="ltr">A4</span>
              </option>
              <option value="فاکتوری">فاکتوری (حرارتی)</option>
            </select>
            <span style={CHEVRON_STYLE}>
              <Chevron />
            </span>
          </div>
        </div>
        <p style={HELPER_STYLE}>قالب چاپ سفارشی و لوگو در نسخه بعد.</p>
      </div>
      <SectionSaveBar
        dirty={anyDirty}
        saved={anySaved}
        pending={anyPending}
        error={anyError}
        onSave={handleSave}
        onReset={handleReset}
      />
    </section>
  );
}