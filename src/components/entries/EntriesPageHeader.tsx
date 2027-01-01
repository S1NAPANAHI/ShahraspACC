import { PlusIcon } from 'lucide-react';
import commonConstants from '@/components/shell/commonConstants';

export interface EntriesPageHeaderProps {
  onAdd: () => void;
  selectedCount?: number;
  onPostSelected?: () => void;
}

export default function EntriesPageHeader({
  onAdd,
  selectedCount = 0,
  onPostSelected,
}: EntriesPageHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-8">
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
          اسناد
        </h1>
        <p
          style={{
            color: '#A1A1AA',
            fontSize: '14px',
            margin: '6px 0 0 0',
          }}
        >
          فهرست اسناد دفتر روزنامه (پیش‌نویس، ثبت‌شده، برگشت‌خورده)
        </p>
      </div>
      <div className="flex items-center gap-3">
        {selectedCount > 0 && onPostSelected && (
          <button
            type="button"
            style={{
              ...commonConstants.amberBtnStyle,
              padding: '8px 14px',
              fontSize: '13px',
            }}
            onClick={onPostSelected}
          >
            ثبت انتخاب‌شده‌ها ({selectedCount})
          </button>
        )}
        <button type="button" onClick={onAdd} style={commonConstants.amberBtnStyle}>
          <PlusIcon className="size-5" style={{ width: 18, height: 18 }} />
          ثبت سند جدید
        </button>
      </div>
    </div>
  );
}
