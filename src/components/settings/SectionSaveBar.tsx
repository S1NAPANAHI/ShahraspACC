import { useCallback } from 'react';
import { RotateCcw } from 'lucide-react';

interface SectionSaveBarProps {
  dirty: boolean;
  saved: boolean;
  pending: boolean;
  error: string | null;
  onSave: () => void;
  onReset: () => void;
  saveLabel?: string;
  resetLabel?: string;
  savingLabel?: string;
  savedLabel?: string;
  unsavedLabel?: string;
}

export function SectionSaveBar({
  dirty,
  saved,
  pending,
  error,
  onSave,
  onReset,
  saveLabel = 'ذخیره',
  resetLabel = 'بازنشانی',
  savingLabel = 'در حال ذخیره…',
  savedLabel = 'ذخیره شد',
  unsavedLabel = 'ذخیره نشده',
}: SectionSaveBarProps) {
  const saveState: 'saved' | 'dirty' = saved && !dirty ? 'saved' : 'dirty';
  const saveStateColor =
    saveState === 'saved' ? 'var(--fs-success)' : 'var(--fs-accent)';
  const saveStateLabel = saveState === 'saved' ? savedLabel : unsavedLabel;

  const handleSave = useCallback(() => {
    onSave();
  }, [onSave]);

  const handleReset = useCallback(() => {
    onReset();
  }, [onReset]);

  return (
    <div
      role="group"
      aria-label="ذخیره و بازنشانی"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        paddingTop: '16px',
        marginTop: '16px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Status badge (rightmost in RTL): dirty dot + label */}
      <span
        role="status"
        aria-live="polite"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '11px',
          fontWeight: 500,
          color: saveStateColor,
        }}
      >
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background:
              saveState === 'saved' ? 'var(--fs-success)' : 'var(--fs-accent)',
          }}
        />
        {saveStateLabel}
      </span>

      {error && (
        <p role="alert" style={{ color: 'var(--fs-danger)', fontSize: '11px', margin: 0 }}>
          {error}
        </p>
      )}

      {/* Actions (right to left in RTL): ذخیره (primary) → بازنشانی (secondary) */}
      <button
        type="button"
        onClick={handleSave}
        disabled={!dirty || pending}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          height: '36px',
          padding: '8px 16px',
          borderRadius: '8px',
          border: 'none',
          background: 'var(--fs-accent)',
          color: '#111317',
          fontSize: '13px',
          fontWeight: 700,
          cursor: pending || !dirty ? 'not-allowed' : 'pointer',
          opacity: pending || !dirty ? 0.5 : 1,
          transition: 'background 150ms ease, transform 100ms ease',
        }}
      >
        {pending ? savingLabel : saveLabel}
      </button>
      <button
        type="button"
        onClick={handleReset}
        disabled={pending || (!dirty && !saved)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          height: '36px',
          padding: '8px 14px',
          borderRadius: '8px',
          border: 'none',
          background: 'var(--fs-bg-control)',
          color: '#D4D8E2',
          fontSize: '13px',
          fontWeight: 500,
          cursor: pending || (!dirty && !saved) ? 'not-allowed' : 'pointer',
          opacity: pending || (!dirty && !saved) ? 0.5 : 1,
          transition: 'background 150ms ease',
        }}
      >
        <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" style={{ marginInlineStart: '4px' }} />
        {resetLabel}
      </button>
    </div>
  );
}
