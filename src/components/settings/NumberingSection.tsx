import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { SectionSaveBar } from './SectionSaveBar';
import DigitsStepper from './DigitsStepper';
import DocumentPreview from './DocumentPreview';
import { toPersianDigits } from '@/lib/formatMoney';
import {
  getDocumentNumberingSequences,
  upsertDocumentNumberingSequence,
  type DocumentNumberingSequence,
} from '@/lib/ipc/document_numbering';

const DOCUMENT_TYPE = 'document';
const DEFAULT_PATTERN = 'INV-{yyyy}-{seq:04d}';

const PRESETS = [
  { label: 'فاکتور INV-2026-0001', value: 'INV-{yyyy}-{seq:04d}' },
  { label: 'سند DOC-0001', value: 'DOC-{seq:04d}' },
  { label: 'رسید RCP-2026-0001', value: 'RCP-{yyyy}-{seq:04d}' },
];


const DEFAULT_DIGITS = 5;

const CONTROL_STYLE: React.CSSProperties = {
  background: '#1E1E1E',
  color: '#F4F5F7',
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

const CODE_STYLE: React.CSSProperties = {
  fontFamily: 'var(--font-family-mono)',
  color: 'var(--fs-text-secondary)',
};

const CHECKBOX_STYLE: React.CSSProperties = {
  width: 18,
  height: 18,
  flex: '0 0 18px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 5,
  border: '1px solid rgba(255,255,255,0.12)',
  background: '#1E1E1E',
  color: '#111317',
};

function periodKeyFor(policy: string): string {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  if (policy === 'yearly') return `${y}`;
  if (policy === 'monthly') return `${y}-${m}`;
  return 'never';
}

function periodLabelFor(policy: string): string {
  if (policy === 'never') return 'هرگز';
  const key = periodKeyFor(policy);
  if (policy === 'yearly') {
    const [year] = key.split('-');
    return `سال ${toPersianDigits(year)}`;
  }
  const [year, month] = key.split('-');
  return `${toPersianDigits(year)}-${toPersianDigits(month)}`;
}

function renderPreviewNumber(
  pattern: string,
  digits: number,
  periodKey: string,
  next: number
): string {
  const parts = periodKey.split('-');
  const isNever = periodKey === 'never';
  const year = isNever ? '0000' : parts[0] ?? '0000';
  const month = isNever ? '00' : parts[1] ?? '00';
  const day = isNever ? '00' : parts[2] ?? '00';
  const yy = year.length >= 2 ? year.slice(-2) : year;
  const tokens: Record<string, string> = {
    YYYY: year,
    YY: yy,
    MM: month,
    DD: day,
    seq: String(next).padStart(digits, '0'),
  };
  return pattern.replace(
    /\{(seq(?::(\d+))?|YYYY|YY|MM|DD)\}/g,
    (match, token: string, width?: string) => {
      if (token === 'seq') return String(next).padStart(digits, '0');
      if (token.startsWith('seq:')) return String(next).padStart(Number(width), '0');
      return tokens[token] ?? match;
    }
  );
}

interface NumberingSectionProps {
  profile: { id: string };
}

export default function NumberingSection({ profile: _profile }: NumberingSectionProps) {
  const [resetPolicy, setResetPolicy] = useState('never');
  const [pattern, setPattern] = useState(DEFAULT_PATTERN);
  const [digits, setDigits] = useState(DEFAULT_DIGITS);
  const [manualOverride, setManualOverride] = useState(false);

  const [savedResetPolicy, setSavedResetPolicy] = useState('never');
  const [savedPattern, setSavedPattern] = useState(DEFAULT_PATTERN);
  const [savedDigits, setSavedDigits] = useState(DEFAULT_DIGITS);
  const [savedManualOverride, setSavedManualOverride] = useState(false);

  const [sequence, setSequence] = useState<DocumentNumberingSequence | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const periodKey = periodKeyFor(resetPolicy);

  useEffect(() => {
    let cancelled = false;
    const pk = periodKeyFor(resetPolicy);
    getDocumentNumberingSequences(DOCUMENT_TYPE)
      .then(rows => {
        if (cancelled) return;
        const existing = rows.find(
          r => r.document_type === DOCUMENT_TYPE && r.period_key === pk
        );
        if (existing) {
          setSequence(existing);
          setResetPolicy(existing.reset_policy);
          setPattern(existing.pattern);
          setDigits(existing.digits);
          setManualOverride(existing.manual_override_allowed);
          setSavedResetPolicy(existing.reset_policy);
          setSavedPattern(existing.pattern);
          setSavedDigits(existing.digits);
          setSavedManualOverride(existing.manual_override_allowed);
        } else {
          setSequence(null);
          setSavedResetPolicy('never');
          setSavedPattern(DEFAULT_PATTERN);
          setSavedDigits(DEFAULT_DIGITS);
          setSavedManualOverride(false);
        }
      })
      .catch(err => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'بارگذاری با خطا مواجه شد');
      });
    return () => {
      cancelled = true;
    };
  }, [resetPolicy]);

  const preview = useMemo(() => {
    const next = (sequence?.last_value ?? 0) + 1;
    return renderPreviewNumber(pattern, digits, periodKey, next);
  }, [pattern, digits, periodKey, sequence?.last_value]);

  const handleSave = useCallback(async () => {
    setError(null);
    setPending(true);
    const pk = periodKeyFor(resetPolicy);
    try {
      const current = sequence ?? {
        id: '',
        document_type: DOCUMENT_TYPE,
        period_key: pk,
        pattern,
        last_value: 0,
        prefix: '',
        digits,
        reset_policy: resetPolicy,
        is_active: true,
        manual_override_allowed: manualOverride,
        created_at: '',
        updated_at: '',
      };
      const result = await upsertDocumentNumberingSequence({
        id: current.id || undefined,
        document_type: DOCUMENT_TYPE,
        period_key: pk,
        pattern,
        last_value: current.last_value,
        prefix: '',
        digits,
        reset_policy: resetPolicy,
        is_active: current.is_active,
        manual_override_allowed: manualOverride,
      });
      setSequence(result);
      setResetPolicy(result.reset_policy);
      setPattern(result.pattern);
      setDigits(result.digits);
      setManualOverride(result.manual_override_allowed);
      setSavedResetPolicy(result.reset_policy);
      setSavedPattern(result.pattern);
      setSavedDigits(result.digits);
      setSavedManualOverride(result.manual_override_allowed);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیره با خطا مواجه شد');
    } finally {
      setPending(false);
    }
  }, [pattern, digits, manualOverride, sequence, resetPolicy]);

  const handleReset = useCallback(() => {
    setResetPolicy(savedResetPolicy);
    setPattern(savedPattern);
    setDigits(savedDigits);
    setManualOverride(savedManualOverride);
    setSaved(false);
    setError(null);
  }, [savedResetPolicy, savedPattern, savedDigits, savedManualOverride]);

  const dirty =
    resetPolicy !== savedResetPolicy ||
    pattern !== savedPattern ||
    digits !== savedDigits ||
    manualOverride !== savedManualOverride;

  return (
    <section dir="rtl" id="settings-numbering">
      <div className="space-y-4">
        <div>
          <label htmlFor="num-reset-policy" style={LABEL_STYLE}>
            سیاست بازنشانی
          </label>
          <div style={WRAPPER_STYLE}>
            <select
              id="num-reset-policy"
              value={resetPolicy}
              onChange={e => setResetPolicy(e.target.value)}
              style={SELECT_STYLE}
            >
              <option value="never">هرگز</option>
              <option value="yearly">سالانه</option>
              <option value="monthly">ماهانه</option>
            </select>
            <span style={CHEVRON_STYLE}>
              <svg viewBox="0 0 20 20" fill="none" width="16" height="16" aria-hidden="true">
                <path
                  d="M5 7.5 10 12.5 15 7.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
        </div>

        <div>
          <span style={LABEL_STYLE}>دوره جاری</span>
          <div
            aria-readonly="true"
            style={{
              ...CONTROL_STYLE,
              opacity: 0.85,
              cursor: 'default',
            }}
          >
            {periodLabelFor(resetPolicy)}
          </div>
        </div>

        <div>
          <label htmlFor="num-pattern" style={LABEL_STYLE}>
            قالب شماره‌گذاری
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {PRESETS.map(p => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPattern(p.value)}
                style={{
                  background: pattern === p.value ? '#F59E0B' : '#1E1E1E',
                  color: pattern === p.value ? '#111317' : '#F4F5F7',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '8px',
                  padding: '6px 10px',
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <input
            id="num-pattern"
            value={pattern}
            onChange={e => setPattern(e.target.value)}
            dir="ltr"
            placeholder="INV-{yyyy}-{seq:04d}"
            spellCheck={false}
            style={{
              ...CONTROL_STYLE,
              fontFamily: 'var(--font-family-mono)',
              textAlign: 'right',
            }}
          />
          <p style={HELPER_STYLE}>
            مثال:{' '}
            <code style={CODE_STYLE} dir="ltr">
              INV-2026-0001
            </code>{' '}
            — قالب باید شامل توکن{' '}
            <code style={CODE_STYLE} dir="ltr">
              {'{seq}'}
            </code>{' '}
            باشد. پیشوند را داخل قالب بنویسید.
          </p>
        </div>

        <div>
          <span style={LABEL_STYLE}>تعداد ارقام شمارنده</span>
          <DigitsStepper value={digits} onChange={setDigits} />
        </div>

        <label
          htmlFor="num-manual-override"
          className="flex cursor-pointer items-center gap-2"
        >
          <input
            id="num-manual-override"
            type="checkbox"
            className="peer sr-only"
            checked={manualOverride}
            onChange={e => setManualOverride(e.target.checked)}
          />
          <span
            aria-hidden="true"
            className="peer-focus-visible:ring-2 peer-focus-visible:ring-[#F59E0B]/60"
            style={{
              ...CHECKBOX_STYLE,
              background: manualOverride ? '#F59E0B' : '#1E1E1E',
              borderColor: manualOverride ? 'transparent' : 'rgba(255,255,255,0.12)',
            }}
          >
            {manualOverride && (
              <Check className="size-3.5" strokeWidth={3} style={{ color: '#111317' }} />
            )}
          </span>
          <span style={{ color: 'var(--fs-text-secondary)', fontSize: 13 }}>
            اجازه شماره دستی
          </span>
        </label>

        <div>
          <span style={LABEL_STYLE}>شماره جاری (پیش‌نمایش)</span>
          <DocumentPreview value={preview} />
        </div>
      </div>
      <SectionSaveBar
        dirty={dirty}
        saved={saved}
        pending={pending}
        error={error}
        onSave={handleSave}
        onReset={handleReset}
      />
    </section>
  );
}