import { Label } from '@/components/ui/label';

export type StatusFilter = 'all' | 'draft' | 'posted' | 'reversed';

interface EntriesToolbarProps {
  statusFilter: StatusFilter;
  statusCounts: Record<StatusFilter, number>;
  onChange: (value: StatusFilter) => void;
}

export default function EntriesToolbar({
  statusFilter,
  statusCounts,
  onChange,
}: EntriesToolbarProps) {
  return (
    <div className="mb-4 flex flex-col gap-1">
      <Label htmlFor="entries-status-filter">وضعیت سند</Label>
      <select
        id="entries-status-filter"
        value={statusFilter}
        onChange={event => onChange(event.target.value as StatusFilter)}
        className="w-48 px-3 py-2 text-sm"
        style={{
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          color: 'var(--color-ink)',
        }}
      >
        <option value="all">همه وضعیت‌ها ({statusCounts.all})</option>
        <option value="draft">پیش‌نویس ({statusCounts.draft})</option>
        <option value="posted">ثبت‌شده ({statusCounts.posted})</option>
        <option value="reversed">برگشت‌خورده ({statusCounts.reversed})</option>
      </select>
    </div>
  );
}
