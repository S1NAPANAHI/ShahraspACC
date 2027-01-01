import { PlusIcon } from 'lucide-react';
import commonConstants from './commonConstants';

export interface CommonPageHeaderProps {
  title: string;
  subtitle: string;
  ctaLabel: string;
  onAdd: () => void;
}

export default function CommonPageHeader({
  title,
  subtitle,
  ctaLabel,
  onAdd,
}: CommonPageHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 mb-6">
      <div>
        <h1
          style={{
            color: '#FFFFFF',
            fontSize: '24px',
            fontWeight: '700',
            margin: 0,
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </h1>
        <p
          style={{
            color: '#A1A1AA',
            fontSize: '14px',
            margin: '6px 0 0 0',
          }}
        >
          {subtitle}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={onAdd} style={commonConstants.amberBtnStyle}>
          <PlusIcon className="size-5" style={{ width: 18, height: 18 }} />
          {ctaLabel}
        </button>
      </div>
    </div>
  );
}
