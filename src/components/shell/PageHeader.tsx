import React from 'react';
import { PlusIcon } from 'lucide-react';

export interface PageHeaderProps {
  title: string;
  subtitle: string;
  ctaLabel?: string;
  onAdd?: () => void;
  secondaryActions?: React.ReactNode[];
  selectedCount?: number;
  onPostSelected?: () => void;
}

const CTA_STYLE: React.CSSProperties = {
  background: '#E0A030',
  color: '#0B0C0E',
  height: '40px',
  padding: '0 16px',
  borderRadius: '10px',
  fontSize: '13px',
  fontWeight: '600',
  border: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  cursor: 'pointer',
  transition: 'background 150ms',
};

export default function PageHeader({
  title,
  subtitle,
  ctaLabel,
  onAdd,
  secondaryActions = [],
  selectedCount = 0,
  onPostSelected,
}: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 mb-6">
      <div>
        <h1
          style={{
            color: '#F2F2F2',
            fontSize: '20px',
            fontWeight: '700',
            margin: 0,
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </h1>
        <p
          style={{
            color: '#9A9A9A',
            fontSize: '14px',
            margin: '6px 0 0 0',
          }}
        >
          {subtitle}
        </p>
      </div>
      <div className="flex items-center gap-[10px]" dir="ltr">
        {selectedCount > 0 && onPostSelected && (
          <button type="button" style={CTA_STYLE} onClick={onPostSelected}>
            ثبت انتخاب‌شده‌ها ({selectedCount})
          </button>
        )}
        {secondaryActions.map((action, i) => (
          <React.Fragment key={i}>{action}</React.Fragment>
        ))}
        {ctaLabel && onAdd && (
          <button type="button" style={CTA_STYLE} onClick={onAdd}>
            <PlusIcon className="size-4" style={{ width: 16, height: 16 }} />
            {ctaLabel}
          </button>
        )}
      </div>
    </div>
  );
}
