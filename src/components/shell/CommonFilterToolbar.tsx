import { Label } from '@/components/ui/label';
import { toPersianDigits } from '@/lib/formatMoney';
import commonConstants from './commonConstants';

export interface FilterGroup {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}

export interface CommonFilterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  filterGroups: FilterGroup[];
  count: string | number;
}

export default function CommonFilterToolbar({
  search,
  onSearchChange,
  filterGroups,
  count,
}: CommonFilterToolbarProps) {
  return (
    <div
      style={{
        background: commonConstants.SURFACE,
        border: commonConstants.BORDER,
        borderRadius: '12px',
        padding: '16px',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3" dir="ltr" style={{ minWidth: 0 }}>
          <div className="relative" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <input
              type="text"
              value={search}
              onChange={e => onSearchChange(e.target.value)}
              placeholder="جستجو…"
              dir="auto"
              className="w-full"
              aria-label="جستجو"
              style={{
                ...commonConstants.compactInputStyle,
                width: '200px',
                paddingRight: search ? '34px' : '12px',
              }}
            />
            {search && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onSearchChange('');
                }}
                style={{
                  position: 'absolute',
                  right: '8px',
                  background: 'transparent',
                  border: 'none',
                  color: '#A1A1AA',
                  cursor: 'pointer',
                  fontSize: '16px',
                  lineHeight: '1',
                  padding: 0,
                }}
                aria-label="پاک‌سازی جستجو"
              >
                ×
              </button>
            )}
          </div>
          {filterGroups.map((group, i) => (
            <div key={i} className="flex flex-col gap-1">
              <Label htmlFor={`common-filter-${i}`}>{group.label}</Label>
              <select
                id={`common-filter-${i}`}
                value={group.value}
                onChange={e => group.onChange(e.target.value)}
                className="w-full"
                style={commonConstants.compactSelectStyle}
              >
                {group.options.map(o => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <div
          style={{
            color: commonConstants.MUTED,
            fontSize: '13px',
            fontWeight: '500',
            whiteSpace: 'nowrap',
            textAlign: 'left',
          }}
        >
          {toPersianDigits(count)} مورد
        </div>
      </div>
    </div>
  );
}
