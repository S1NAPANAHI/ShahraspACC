import { Link } from 'react-router-dom';
import { PlusIcon } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface EntriesHeaderProps {
  entryCount: number;
  draftCount: number;
  postedCount: number;
  reversedCount: number;
  selectedCount: number;
  busy: boolean;
  onPostSelected: () => void;
}

export default function EntriesHeader({
  entryCount,
  draftCount,
  postedCount,
  reversedCount,
  selectedCount,
  busy,
  onPostSelected,
}: EntriesHeaderProps) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          اسناد
        </h2>
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {entryCount} سند · {draftCount} پیش‌نویس · {postedCount} ثبت‌شده · {reversedCount}{' '}
          برگشت‌خورده
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {selectedCount > 0 && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={onPostSelected}
          >
            ثبت انتخاب‌شده‌ها ({selectedCount})
          </Button>
        )}
        <Link to="/new" className={cn(buttonVariants(), 'gap-1.5')}>
          <PlusIcon className="size-4" />
          <span>ثبت سند جدید</span>
        </Link>
      </div>
    </div>
  );
}
