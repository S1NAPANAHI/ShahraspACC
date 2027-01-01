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

interface FiscalSectionProps {
  profile: { fiscal_year_start: string; id: string };
}

export default function FiscalSection({ profile }: FiscalSectionProps) {
  const yearStart = useSetting(
    'fiscal:year_start',
    profile.id,
    profile.fiscal_year_start ?? '۰۱-۰۱'
  );

  const handleSave = useCallback(() => {
    yearStart.save();
  }, [yearStart]);

  const handleReset = useCallback(() => {
    yearStart.reset();
  }, [yearStart]);

  return (
    <section dir="rtl" id="settings-fiscal">
      <div className="space-y-3">
        <div style={{ maxWidth: '220px', marginInlineStart: 'auto' }}>
          <label
            htmlFor="fiscal-year-start"
            className="mb-1 block text-xs font-medium"
            style={LABEL_STYLE}
          >
            شروع سال مالی (ماه-روز)
          </label>
          <input
            id="fiscal-year-start"
            value={yearStart.value}
            onChange={e => yearStart.setValue(e.target.value)}
            dir="ltr"
            placeholder="۰۱-۰۱"
            className="w-full text-sm"
            style={{ ...CONTROL_STYLE, maxWidth: '100%' }}
          />
          <p style={HELPER_STYLE}>
            فرمت ماه-روز (<bdi>۰۱-۰۱</bdi> برای ۱ فروردین)
          </p>
          {yearStart.value && (
            <p style={HELPER_STYLE}>
              مقدار فعلی: <bdi dir="ltr">{toFaDigits(yearStart.value)}</bdi>
              (<bdi>۱ فروردین</bdi>)
            </p>
          )}
        </div>
      </div>
      <SectionSaveBar
        dirty={yearStart.dirty}
        saved={yearStart.saved}
        pending={yearStart.pending}
        error={yearStart.error}
        onSave={handleSave}
        onReset={handleReset}
      />
    </section>
  );
}
