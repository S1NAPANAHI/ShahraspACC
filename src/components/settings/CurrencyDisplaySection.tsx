import { useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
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
  fontSize: '14px',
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

const CURRENCY_OPTIONS = [
  { value: 'RIAL', label: 'ریال (IRR)' },
  { value: 'TOMAN', label: 'تومان (IRR / ۱۰)' },
];

interface CurrencyDisplaySectionProps {
  profile: { currency: string; id: string };
}

export default function CurrencyDisplaySection({ profile }: CurrencyDisplaySectionProps) {
  const canonical = useSetting('currency-display:canonical', profile.id, profile.currency);
  const symbol = useSetting(
    'currency-display:symbol',
    profile.id,
    profile.currency === 'TOMAN' ? 'تومان' : 'ریال'
  );
  const persianDigits = useSetting('currency-display:persian_digits', profile.id, 'true');

  const handleSave = useCallback(() => {
    canonical.save();
    symbol.save();
    persianDigits.save();
  }, [canonical, symbol, persianDigits]);

  const handleReset = useCallback(() => {
    canonical.reset();
    symbol.reset();
    persianDigits.reset();
  }, [canonical, symbol, persianDigits]);

  const anyPending = canonical.pending || symbol.pending || persianDigits.pending;
  const anyError = canonical.error || symbol.error || persianDigits.error;
  const anyDirty = canonical.dirty || symbol.dirty || persianDigits.dirty;
  const anySaved = canonical.saved && symbol.saved && persianDigits.saved;

  return (
    <section dir="rtl" id="settings-currency-display">
      <div className="space-y-3">
        <div>
          <label
            htmlFor="curr-canonical"
            className="mb-1 block text-xs font-medium"
            style={LABEL_STYLE}
          >
            واحد پایه ذخیره‌سازی
          </label>
          <div style={WRAPPER_STYLE}>
            <select
              id="curr-canonical"
              value={canonical.value}
              onChange={e => canonical.setValue(e.target.value)}
              dir="ltr"
              className="w-full text-sm"
              style={SELECT_STYLE}
            >
              {CURRENCY_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="size-4 shrink-0" style={CHEVRON_STYLE} />
          </div>
        </div>
        <div>
          <label
            htmlFor="curr-symbol"
            className="mb-1 block text-xs font-medium"
            style={LABEL_STYLE}
          >
            نماد نمایشی
          </label>
          <input
            id="curr-symbol"
            value={symbol.value}
            onChange={e => symbol.setValue(e.target.value)}
            dir="ltr"
            className="w-full text-sm"
            style={CONTROL_STYLE}
          />
          <p style={HELPER_STYLE}>
            نمایش (فارسی): {toFaDigits(symbol.value)}
          </p>
        </div>
        <div className="flex items-start gap-2">
          <input
            id="curr-persian-digits"
            type="checkbox"
            checked={persianDigits.value === 'true'}
            onChange={e => persianDigits.setValue(e.target.checked ? 'true' : 'false')}
            className="shrink-0 mt-[2px]"
            style={{
              width: '18px',
              height: '18px',
              accentColor: 'var(--fs-accent)',
              background: 'var(--fs-bg-control)',
              border: '1px solid transparent',
              borderRadius: '4px',
            }}
          />
          <label
            htmlFor="curr-persian-digits"
            className="text-xs font-medium"
            style={{ color: 'var(--fs-text-secondary)' }}
          >
            نمایش اعداد با رقم فارسی (۰۱۲۳)
          </label>
        </div>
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
