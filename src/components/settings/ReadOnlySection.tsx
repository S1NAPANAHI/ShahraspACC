import StatusPill from '@/components/settings/StatusPill';

export interface ReadOnlyRow {
  label: string;
  value: React.ReactNode;
  status?: React.ReactNode;
}

interface ReadOnlySectionProps {
  id: string;
  title: string;
  description?: string;
  rows: ReadOnlyRow[];
  note?: string;
  Icon?: React.ElementType;
}

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function toFaDigits(value: string | number): string {
  return String(value).replace(/\d/g, d => PERSIAN_DIGITS[Number(d)]);
}

export default function ReadOnlySection({
  id,
  title,
  description,
  rows,
  note,
  Icon,
}: ReadOnlySectionProps) {
  return (
    <section dir="rtl" id={`settings-${id}`}>
      <StatusPill variant="readonly" className="mb-3">
        فقط خواندنی
      </StatusPill>
      {Icon && (
        <div className="mb-2 flex items-center gap-2">
          <Icon className="size-4 shrink-0" />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {title}
          </h3>
        </div>
      )}
      {!Icon && (
        <h3 className="mb-2 text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          {title}
        </h3>
      )}
      <p className="mb-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
        این بخش در نسخه فعلی فقط خواندنی است
      </p>
      {description && (
        <p className="mb-3 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          {description}
        </p>
      )}
      <dl className="divide-y divide-white/5">
        {rows.map(row => (
          <div
            key={row.label}
            className="py-3.5 flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4"
          >
            <dt className="text-sm lg:text-base" style={{ color: 'var(--color-text-secondary)' }}>
              {row.label}
            </dt>
            <div className="flex flex-col lg:flex-row items-end lg:items-center gap-3 lg:gap-4 justify-end lg:justify-between">
              <dd
                dir="ltr"
                className="text-sm lg:text-base font-medium"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {row.value}
              </dd>
              {row.status && <span className="shrink-0">{row.status}</span>}
            </div>
          </div>
        ))}
      </dl>
      {note && (
        <p className="mt-3 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          {note}
        </p>
      )}
    </section>
  );
}
