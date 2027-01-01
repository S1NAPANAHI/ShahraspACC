import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccountsStore } from '@/stores/accountsStore';
import { useProfileStore } from '@/stores/profileStore';
import { postJournalDraft, postJournalDrafts, reverseJournalEntry } from '@/lib/ipc/entries';
import type { JournalEntry } from '@/types';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import TableToolbar from '@/components/shell/TableToolbar';
import TableCard from '@/components/shell/TableCard';
import KpiStrip from '@/components/shell/KpiStrip';
import EntriesDataTable from '@/components/entries/EntriesDataTable';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { notifyError, notifySuccess } from '@/lib/notify';
import {
  STATUS_CONFIG,
  type EntryStatusFilter,
  type SortBy,
} from '@/components/entries/entriesConstants';

interface Props {
  entries: JournalEntry[];
  loading: boolean;
  error: string;
  onChanged: () => void;
}

function Entries({ entries, loading, error, onChanged }: Props) {
  const navigate = useNavigate();
  const accounts = useAccountsStore(s => s.accounts);
  const profileId = useProfileStore(s => s.profile?.id ?? '');
  const exponentByCurrency = new Map(accounts.map(a => [a.currency, a.minor_unit_exponent]));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<EntryStatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortBy | null>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [pendingReverse, setPendingReverse] = useState<JournalEntry | null>(null);

  const statusCounts = useMemo(
    () => ({
      all: entries.length,
      draft: entries.filter(entry => entry.status === 'draft').length,
      posted: entries.filter(entry => entry.status === 'posted').length,
      reversed: entries.filter(entry => entry.status === 'reversed').length,
    }),
    [entries]
  );

  const filtered = useMemo(
    () => entries.filter(e => statusFilter === 'all' || e.status === statusFilter),
    [entries, statusFilter]
  );

  const sorted = useMemo(() => {
    if (!sortBy) return filtered;
    const factor = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      let av: unknown;
      let bv: unknown;
      if (sortBy === 'date') {
        av = a.date;
        bv = b.date;
      } else if (sortBy === 'description') {
        av = a.description ?? '';
        bv = b.description ?? '';
      } else if (sortBy === 'status') {
        av = a.status;
        bv = b.status;
      } else {
        av = a.lines.reduce((sum, line) => sum + line.debit_minor, 0);
        bv = b.lines.reduce((sum, line) => sum + line.debit_minor, 0);
      }
      if (av === bv) return 0;
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * factor;
      return (String(av) > String(bv) ? 1 : -1) * factor;
    });
  }, [filtered, sortBy, sortDir]);

  function toggle(id: string, checked: boolean) {
    setSelected(prev => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function run(action: () => Promise<unknown>, successTitle: string) {
    setBusy(true);
    setActionError('');
    try {
      await action();
      notifySuccess(successTitle);
      onChanged();
    } catch (err) {
      setActionError(String(err));
      notifyError('خطا در انجام عملیات سند', String(err));
    } finally {
      setBusy(false);
    }
  }

  async function postSelected() {
    const ids = Array.from(selected);
    await run(() => postJournalDrafts({ ids, profile_id: profileId }), 'اسناد انتخاب‌شده ثبت شدند');
    setSelected(new Set());
  }

  async function reverseConfirmed() {
    if (!pendingReverse) return;
    const entry = pendingReverse;
    setPendingReverse(null);
    const reason = reasons[entry.id]?.trim() || undefined;
    await run(async () => {
      await reverseJournalEntry(entry.id, reason);
      setReasons(prev => {
        const next = { ...prev };
        delete next[entry.id];
        return next;
      });
    }, 'سند برگشت خورد');
  }

  const handleSort = (key: SortBy) => {
    if (sortBy === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(key);
      setSortDir('asc');
    }
  };

  const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
    { value: 'all', label: 'همه وضعیت‌ها' },
    { value: 'draft', label: STATUS_CONFIG.draft.label },
    { value: 'posted', label: STATUS_CONFIG.posted.label },
    { value: 'reversed', label: STATUS_CONFIG.reversed.label },
  ];

  return (
    <CommonPageShell>
      <PageHeader
        title="اسناد"
        subtitle="فهرست اسناد دفتر روزنامه (پیش‌نویس، ثبت‌شده، برگشت‌خورده)"
        ctaLabel="ثبت سند جدید"
        onAdd={() => navigate('/new')}
        selectedCount={selected.size}
        onPostSelected={() => void postSelected()}
      />

      <div style={{ marginBottom: '16px' }}>
        <KpiStrip
          cells={[
            { label: 'کل اسناد', value: entries.length },
            { label: 'پیش‌نویس', value: statusCounts.draft },
            { label: 'ثبت‌شده', value: statusCounts.posted, variant: 'positive' },
            { label: 'برگشت شده', value: statusCounts.reversed, variant: 'negative' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingSkeleton variant="rows" rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={onChanged} />
      ) : sorted.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center' }}>
          <EmptyState
            title={entries.length === 0 ? 'هنوز سندی ثبت نشده است' : 'سندی با این وضعیت یافت نشد'}
            description={
              entries.length === 0
                ? 'با دکمه «ثبت سند جدید» اولین سندتان را بسازید.'
                : 'فیلتر وضعیت را تغییر دهید.'
            }
          />
        </div>
      ) : (
        <TableCard
          toolbar={
            <TableToolbar
              search=""
              onSearchChange={() => {}}
              filterGroups={[
                {
                  label: 'وضعیت سند',
                  value: statusFilter,
                  onChange: (v: string) => setStatusFilter(v as EntryStatusFilter),
                  options: STATUS_OPTIONS,
                },
              ]}
              count={filtered.length}
            />
          }
        >
          <EntriesDataTable
            rows={sorted}
            sortBy={sortBy}
            sortDir={sortDir}
            onSort={handleSort}
            selected={selected}
            onToggle={toggle}
            onPost={id =>
              void run(() => postJournalDraft({ id, profile_id: profileId }), 'سند ثبت شد')
            }
            onReverse={entry => setPendingReverse(entry)}
            reasons={reasons}
            onReasonChange={(id, value) => setReasons(prev => ({ ...prev, [id]: value }))}
            busy={busy}
            exponentByCurrency={exponentByCurrency}
          />
        </TableCard>
      )}

      {actionError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border px-4 py-3 text-sm"
          style={{
            borderColor: 'var(--color-border)',
            background: 'var(--color-error-bg)',
            color: 'var(--color-error)',
          }}
        >
          {actionError}
        </div>
      )}

      <ConfirmDialog
        open={pendingReverse !== null}
        title="برگشت سند"
        description={
          pendingReverse
            ? `سند «${pendingReverse.description || pendingReverse.date}» برگشت می‌خورد و یک سند معکوس ثبت می‌شود. ادامه می‌دهید؟`
            : undefined
        }
        confirmLabel="برگشت سند"
        destructive
        onConfirm={() => void reverseConfirmed()}
        onCancel={() => setPendingReverse(null)}
      />
    </CommonPageShell>
  );
}

export default Entries;
