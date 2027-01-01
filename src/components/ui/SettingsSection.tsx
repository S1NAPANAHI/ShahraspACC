import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SettingsSectionProps {
  /** Section heading shown in the toggle button. */
  title: string;
  /** Optional supporting text below the title. */
  description?: string;
  /** Section body content. */
  children: React.ReactNode;
  /** Whether the section starts open. Defaults to true (desktop accordions open). */
  defaultOpen?: boolean;
}

export default function SettingsSection({
  title,
  description,
  children,
  defaultOpen = true,
}: SettingsSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      className="rounded-lg border"
      style={{ background: 'var(--color-card)', borderColor: 'var(--color-border)' }}
    >
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls={`settings-section-${title}`}
        className={cn(
          'flex w-full items-center justify-between gap-2 p-3 text-left transition-colors',
          'hover:bg-surface/50 focus-visible:ring-2 focus-visible:ring-primary-300 focus-visible:outline-none',
          !open ? 'border-b border-border rounded-b-none' : 'rounded-lg'
        )}
      >
        <div className="flex items-center gap-2 w-full min-w-0">
          {open ? (
            <ChevronUp className="size-4 shrink-0" />
          ) : (
            <ChevronDown className="size-4 shrink-0" />
          )}
          <h3
            className="text-sm font-semibold truncate"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {title}
          </h3>
        </div>
        {description && (
          <p className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>
            {description}
          </p>
        )}
      </button>
      {open && (
        <div
          id={`settings-section-${title}`}
          className="border-t border-border pt-3 pb-3"
          style={{ borderColor: 'var(--color-border)' }}
        >
          {children}
        </div>
      )}
    </section>
  );
}
