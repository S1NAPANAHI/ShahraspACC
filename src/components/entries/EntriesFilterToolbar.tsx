import { Label } from '@/components/ui/label';
import commonConstants from '@/components/shell/commonConstants';
import { type EntryStatusFilter } from '@/components/entries/entriesConstants';

interface EntriesFilterToolbarProps {
  statusFilter: EntryStatusFilter;
  statusCounts: Record<EntryStatusFilter, number>;
  count: number;
  onChange: (value: EntryStatusFilter) => void;
}

export default function EntriesFilterToolbar({
  statusFilter,
  statusCounts,
  count,
  onChange,
}: EntriesFilterToolbarProps) {
  return (
    <div
      style={{
        background: commonConstants.SURFACE,
        border: commonConstants.BORDER,
        borderRadius: '12px',
        padding: '16px 20px',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-8">
        <div className="flex items-center gap-6 min-w-0 flex-1">
          <Label htmlFor="entries-status-filter">وضعیت سند</Label>
          <select
            id="entries-status-filter"
            value={statusFilter}
            onChange={event => onChange(event.target.value as EntryStatusFilter)}
            className="w-48 px-3 py-2 text-sm"
            style={{ ...commonConstants.selectStyle, minWidth: '200px' }}
          >
            <option value="all">همه وضعیت‌ها ({statusCounts.all})</option>
            <option value="draft">پیش‌نویس ({statusCounts.draft})</option>
            <option value="posted">ثبت‌شده ({statusCounts.posted})</option>
            <option value="reversed">برگشت‌خورده ({statusCounts.reversed})</option>
          </select>
        </div>
        <div
          style={{
            textAlign: 'right',
            color: commonConstants.MUTED,
            fontSize: '14px',
            fontWeight: '500',
          }}
        >
          {count} سند
        </div>
      </div>
    </div>
  );
}
