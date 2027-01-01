import { useCallback } from 'react';
import { useSetting } from './useSetting';
import { SectionSaveBar } from './SectionSaveBar';
import { toFaDigits } from './ReadOnlySection';

const CONTROL_STYLE: React.CSSProperties = {
  background: 'var(--fs-bg-control)',
  color: 'var(--fs-text-primary)',
  border: '1px solid transparent',
  borderRadius: '10px',
  paddingInline: '12px',
  height: '42px',
  fontSize: '14px',
  fontVariantNumeric: 'tabular-nums',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
  textAlign: 'right',
  width: '100%',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  color: 'var(--fs-text-secondary)',
  fontSize: '13px',
  fontWeight: 500,
};

const HELPER_STYLE: React.CSSProperties = {
  marginTop: '4px',
  color: 'var(--fs-text-muted)',
  fontSize: '11px',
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

interface TaxSectionProps {
  profile: { id: string };
}

export default function TaxSection({ profile }: TaxSectionProps) {
  const rate = useSetting('tax:rate', profile.id, '9');
  const inclusive = useSetting('tax:inclusive', profile.id, 'true');

  const handleSave = useCallback(() => {
    rate.save();
    inclusive.save();
  }, [rate, inclusive]);

  const handleReset = useCallback(() => {
    rate.reset();
    inclusive.reset();
  }, [rate, inclusive]);

  const anyPending = rate.pending || inclusive.pending;
  const anyError = rate.error || inclusive.error;
  const anyDirty = rate.dirty || inclusive.dirty;
  const anySaved = rate.saved && inclusive.saved;

  return (
    <section dir="rtl" id="settings-tax">
      <div className="space-y-3">
        <div style={{ maxWidth: '180px', marginInlineStart: 'auto' }}>
          <label
            htmlFor="tax-rate"
            className="mb-1 block text-xs font-medium"
            style={LABEL_STYLE}
          >
            نرخ مالیات (%)
          </label>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              direction: 'ltr',
            }}
          >
            <input
              id="tax-rate"
              type="text"
              inputMode="decimal"
              value={rate.value}
              onChange={e => rate.setValue(e.target.value.replace(/[^0-9.]/g, ''))}
              dir="ltr"
              className="w-full text-sm"
              style={{
                ...CONTROL_STYLE,
                maxWidth: '100%',
                paddingInlineEnd: '28px',
              }}
            />
            <span style={{ color: 'var(--fs-text-muted)', fontSize: '14px' }}>٪</span>
          </div>
          <p style={HELPER_STYLE}>
            مقدار فعلی: <bdi dir="ltr">{toFaDigits(rate.value)}</bdi>
            <bdi>٪</bdi>
          </p>
        </div>
        <div className="flex items-start gap-2">
          <input
            id="tax-inclusive"
            type="checkbox"
            checked={inclusive.value === 'true'}
            onChange={e => inclusive.setValue(e.target.checked ? 'true' : 'false')}
            className="shrink-0 mt-[2px]"
            style={CHECKBOX_STYLE}
          />
          <label
            htmlFor="tax-inclusive"
            className="text-xs font-medium"
            style={{ color: 'var(--fs-text-secondary)' }}
          >
            مالیات شامل مبلغ باشد (قیمت نهایی شامل مالیات است)
          </label>
        </div>
        <p style={HELPER_STYLE}>
          نرخ سراسری پیکربندی نشده است؛ در هر ردیف فاکتور و هزینه قابل بازنویسی است.
        </p>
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
