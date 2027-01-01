import React from 'react';
import { SearchIcon } from 'lucide-react';
import { toPersianDigits } from '@/lib/formatMoney';
import FilterSelect from '@/components/shell/FilterSelect';

export interface FilterGroup {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}

export interface TableToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  filterGroups: FilterGroup[];
  count: string | number;
}

const INPUT_STYLE: React.CSSProperties = {
  background: '#1A1A1A',
  border: '1px solid #3A3A3A',
  color: '#F2F2F2',
  borderRadius: '8px',
  fontSize: '13px',
  outline: 'none',
};

const COUNT_STYLE: React.CSSProperties = {
  color: '#9A9A9A',
  fontSize: '12px',
  background: '#1E1E1E',
  border: '1px solid #3A3A3A',
  padding: '4px 10px',
  borderRadius: '6px',
  whiteSpace: 'nowrap',
};

export default function TableToolbar({
  search,
  onSearchChange,
  filterGroups,
  count,
}: TableToolbarProps) {
  const persianCount = toPersianDigits(typeof count === 'number' ? String(count) : count);
  return (
    <div
      className="bg-[#282828] border-b border-[#363636] px-4 h-14 flex items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2" dir="ltr" style={{ minWidth: 0 }}>
        <div className="relative inline-flex" style={{ display: 'inline-flex', alignItems: 'center' }}>
          <input
            type="text"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="جستجو…"
            dir="auto"
            className="w-64 h-9"
            aria-label="جستجو"
            style={{
              ...INPUT_STYLE,
              width: '200px',
              padding: '0 8px 0 30px',
            }}
          />
          <SearchIcon
            className="size-4"
            style={{ position: 'absolute', left: '8px', color: '#9A9A9A' }}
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
                color: '#9A9A9A',
                cursor: 'pointer',
                fontSize: '14px',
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
          <FilterSelect
            key={i}
            label={group.label}
            value={group.value}
            options={group.options}
            onChange={group.onChange}
          />
        ))}
      </div>
      <div style={COUNT_STYLE}>{persianCount} مورد</div>
    </div>
  );
}
