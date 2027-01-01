import { useCallback } from 'react';
import { statusFor } from '@/components/entries/entriesConstants';
import DateText from '@/components/ui/DateText';
import MoneyText from '@/components/ui/MoneyText';
import { Button } from '@/components/ui/button';
import type { JournalEntry } from '@/types';

const cellBorder = { borderColor: 'rgba(255,255,255,0.07)' } as const;

interface EntriesTableRowProps {
  entry: JournalEntry;
  selected: boolean;
  onToggle: (checked: boolean) => void;
  onPost: () => void;
  onReverse: () => void;
  reason: string;
  onReasonChange: (value: string) => void;
  busy: boolean;
  exponentByCurrency: Map<string, number>;
}

export default function EntriesTableRow({
  entry,
  selected,
  onToggle,
  onPost,
  onReverse,
  reason,
  onReasonChange,
  busy,
  exponentByCurrency,
}: EntriesTableRowProps) {
  const status = statusFor(entry.status);
  const currency = entry.lines[0]?.currency ?? 'IRR';
  const exponent = exponentByCurrency.get(currency) ?? 2;
  const totalMinor = entry.lines.reduce((sum, line) => sum + line.debit_minor, 0);

  const handleToggle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onToggle(e.target.checked),
    [onToggle]
  );
  const handleReasonChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onReasonChange(e.target.value),
    [onReasonChange]
  );

  return (
    <tr
      key={entry.id}
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        background: 'transparent',
        transition: 'background 150ms',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLTableRowElement).style.background = '#1A1D23';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLTableRowElement).style.background = 'transparent';
      }}
    >
      <td className="px-4 py-4 text-center" style={cellBorder}>
        <input
          type="checkbox"
          checked={selected}
          onChange={handleToggle}
          aria-label={`انتخاب سند ${entry.description || entry.date}`}
          className="size-4 cursor-pointer"
          disabled={busy || entry.status !== 'draft'}
        />
      </td>
      <td
        className="px-4 py-4"
        style={{ ...cellBorder, color: '#E4E4E7', fontSize: '14px', fontWeight: '500' }}
      >
        <DateText value={entry.date} />
      </td>
      <td className="px-4 py-4" style={{ ...cellBorder, color: '#E4E4E7', fontSize: '14px' }}>
        {entry.description || '—'}
      </td>
      <td className="px-4 py-4 text-center" style={cellBorder}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: '600',
            background: status.bg,
            color: status.text,
            padding: '3px 8px',
            borderRadius: '6px',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: status.text,
              marginLeft: '4px',
            }}
          />
          {status.label}
        </span>
      </td>
      <td
        className="px-4 py-4 text-right"
        style={{
          ...cellBorder,
          fontVariantNumeric: 'tabular-nums',
          fontWeight: '600',
          color: '#E4E4E7',
        }}
      >
        <MoneyText minor={totalMinor} exponent={exponent} />
      </td>
      <td className="px-4 py-4 text-center" style={cellBorder}>
        <div className="flex items-center justify-center gap-2">
          {entry.status === 'draft' && (
            <>
              <Button type="button" size="sm" disabled={busy} onClick={onPost}>
                ثبت
              </Button>
            </>
          )}
          {entry.status === 'posted' && (
            <>
              <input
                type="text"
                value={reason}
                onChange={handleReasonChange}
                placeholder="علت برگشت (اختیاری)"
                aria-label="علت برگشت سند"
                className="w-36 rounded-md border px-2 py-1 text-sm"
                style={{
                  borderColor: 'var(--color-border)',
                  background: 'var(--color-surface)',
                  color: 'var(--color-ink)',
                }}
              />
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={onReverse}>
                برگشت
              </Button>
            </>
          )}
          {entry.status === 'reversed' && <span aria-hidden="true">—</span>}
        </div>
      </td>
    </tr>
  );
}
