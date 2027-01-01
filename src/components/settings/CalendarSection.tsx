import { useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import { useSetting } from './useSetting';
import { SectionSaveBar } from './SectionSaveBar';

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

const CALENDAR_OPTIONS = [
  { value: 'jalali', label: 'شمسی (Jalali)' },
  { value: 'gregorian', label: 'میلادی (Gregorian)' },
];

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Tehran', label: 'تهران (Asia/Tehran)' },
  { value: 'UTC', label: 'UTC' },
  { value: 'Asia/Dubai', label: 'دبی (Asia/Dubai)' },
  { value: 'Europe/London', label: 'لندرا (Europe/London)' },
];

interface CalendarSectionProps {
  profile: { id: string };
}

export default function CalendarSection({ profile }: CalendarSectionProps) {
  const system = useSetting('calendar:system', profile.id, 'jalali');
  const timezone = useSetting(
    'calendar:timezone',
    profile.id,
    Intl.DateTimeFormat().resolvedOptions().timeZone
  );

  const handleSave = useCallback(() => {
    system.save();
    timezone.save();
  }, [system, timezone]);

  const handleReset = useCallback(() => {
    system.reset();
    timezone.reset();
  }, [system, timezone]);

  const anyPending = system.pending || timezone.pending;
  const anyError = system.error || timezone.error;
  const anyDirty = system.dirty || timezone.dirty;
  const anySaved = system.saved && timezone.saved;

  return (
    <section dir="rtl" id="settings-calendar">
      <div className="space-y-3">
        <div>
          <label
            htmlFor="cal-system"
            className="mb-1 block text-xs font-medium"
            style={LABEL_STYLE}
          >
            تقویم پیش‌فرض
          </label>
          <div style={WRAPPER_STYLE}>
            <select
              id="cal-system"
              value={system.value}
              onChange={e => system.setValue(e.target.value)}
              dir="ltr"
              className="w-full text-sm"
              style={SELECT_STYLE}
            >
              {CALENDAR_OPTIONS.map(o => (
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
            htmlFor="cal-timezone"
            className="mb-1 block text-xs font-medium"
            style={LABEL_STYLE}
          >
            منطقه زمانی
          </label>
          <div style={WRAPPER_STYLE}>
            <select
              id="cal-timezone"
              value={timezone.value}
              onChange={e => timezone.setValue(e.target.value)}
              dir="ltr"
              className="w-full text-sm"
              style={SELECT_STYLE}
            >
              {TIMEZONE_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="size-4 shrink-0" style={CHEVRON_STYLE} />
          </div>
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
