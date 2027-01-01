import { useCallback } from 'react';
import { useSetting } from './useSetting';
import { SectionSaveBar } from './SectionSaveBar';

interface PaymentSectionProps {
  profile: { id: string };
}

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  color: 'var(--fs-text-secondary)',
  fontSize: '13px',
  fontWeight: 500,
};

const HELPER_STYLE: React.CSSProperties = {
  marginTop: '8px',
  color: 'var(--fs-text-muted)',
  fontSize: '11px',
};

const TILE_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: '10px',
  padding: '12px 14px',
  background: 'var(--fs-bg-control)',
  borderRadius: '10px',
  cursor: 'pointer',
  height: '46px',
};

const TILE_LABEL_STYLE: React.CSSProperties = {
  color: 'var(--fs-text-primary)',
  fontSize: '13px',
  textAlign: 'right',
};

const CHECKBOX_STYLE: React.CSSProperties = {
  width: '18px',
  height: '18px',
  borderRadius: '5px',
  border: '1px solid #1E1E1E',
  background: 'var(--fs-bg-control)',
  flexShrink: 0,
  cursor: 'pointer',
  appearance: 'none',
  WebkitAppearance: 'none',
  boxSizing: 'border-box',
};

const PAYMENT_METHODS = [
  { value: 'cash', label: 'نقدی' },
  { value: 'bank', label: 'بانکی' },
  { value: 'pos', label: 'کارتخوان (POS)' },
  { value: 'cheque', label: 'چک' },
  { value: 'gateway', label: 'درگاه' },
];

export default function PaymentSection({ profile }: PaymentSectionProps) {
  const methods = useSetting('payment:methods', profile.id, 'cash,bank,pos');

  const handleSave = useCallback(() => {
    methods.save();
  }, [methods]);

  const handleReset = useCallback(() => {
    methods.reset();
  }, [methods]);

  const vals = methods.value.split(',').filter(Boolean);

  const toggleMethod = useCallback(
    (value: string, checked: boolean) => {
      if (checked) {
        if (!vals.includes(value)) methods.setValue([...vals, value].join(','));
      } else {
        methods.setValue(vals.filter(v => v !== value).join(','));
      }
    },
    [methods, vals]
  );

  return (
    <section dir="rtl" id="settings-payment">
      <div className="space-y-3">
        <div>
          <label
            htmlFor="pay-methods"
            className="mb-1 block text-xs font-medium"
            style={LABEL_STYLE}
          >
            روش‌های پرداخت فعال
          </label>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '10px 12px',
            }}
          >
            {PAYMENT_METHODS.map((m, idx) => {
              const checked = vals.includes(m.value);
              const isLast = idx === PAYMENT_METHODS.length - 1;
              return (
                <label
                  key={m.value}
                  onClick={() => toggleMethod(m.value, !checked)}
                  style={{
                    ...TILE_STYLE,
                    gridColumn: isLast ? '1 / -1' : 'auto',
                  }}
                >
                  {/* Checkbox first (inline-start / right in RTL), then label */}
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={e => toggleMethod(m.value, e.target.checked)}
                    style={CHECKBOX_STYLE}
                  />
                  <span style={TILE_LABEL_STYLE}>{m.label}</span>
                </label>
              );
            })}
          </div>
          <p style={HELPER_STYLE}>
            اتصال به فرم‌های تراکنش و درگاه‌ها در نسخه بعد.
          </p>
        </div>
      </div>
      <SectionSaveBar
        dirty={methods.dirty}
        saved={methods.saved}
        pending={methods.pending}
        error={methods.error}
        onSave={handleSave}
        onReset={handleReset}
      />
    </section>
  );
}
