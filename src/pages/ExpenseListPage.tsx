import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { notifyError, notifySuccess } from '@/lib/notify';
import { useExpenseStore } from '@/stores/expenseStore';
import type { Expense } from '@/types/expense';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import TableToolbar from '@/components/shell/TableToolbar';
import TableCard from '@/components/shell/TableCard';
import KpiStrip from '@/components/shell/KpiStrip';
import CommonDataTable from '@/components/shell/CommonDataTable';
import commonConstants from '@/components/shell/commonConstants';
import { STATUS_CONFIG } from '@/components/expenses/expensesConstants';

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'همه وضعیت‌ها' },
  { value: 'draft', label: STATUS_CONFIG.draft.label },
  { value: 'posted', label: STATUS_CONFIG.posted.label },
  { value: 'reversed', label: STATUS_CONFIG.reversed.label },
  { value: 'voided', label: STATUS_CONFIG.voided.label },
];

export default function ExpenseListPage() {
  const { expenses, loadAll, remove } = useExpenseStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string | null>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const pageSize = 10;

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const pendingDelete = expenses.find(e => e.id === pendingDeleteId) ?? null;

  const filtered = useMemo(() => {
    let result = expenses.filter(e => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        e.category.toLowerCase().includes(q) ||
        (e.description ?? '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
    if (sortBy) {
      result = [...result].sort((a, b) => {
        let cmp = 0;
        if (sortBy === 'date') {
          cmp = a.date.localeCompare(b.date);
        } else if (sortBy === 'category') {
          cmp = a.category.localeCompare(b.category, 'fa');
        } else if (sortBy === 'description') {
          cmp = (a.description ?? '').localeCompare(b.description ?? '', 'fa');
        } else if (sortBy === 'amount') {
          cmp = a.amount_minor - b.amount_minor;
        } else if (sortBy === 'status') {
          cmp = a.status.localeCompare(b.status);
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return result;
  }, [expenses, search, statusFilter, sortBy, sortDir]);

  const currentPageExpenses = filtered.slice(0, pageSize);
  const statusCounts = {
    draft: filtered.filter(e => e.status === 'draft').length,
    posted: filtered.filter(e => e.status === 'posted').length,
    reversed: filtered.filter(e => e.status === 'reversed').length,
    voided: filtered.filter(e => e.status === 'voided').length,
  };

  const handleEdit = useCallback(
    (expense: Expense) => {
      navigate(`/expenses/${expense.id}/edit`);
    },
    [navigate]
  );
  const handleView = useCallback(
    (expense: Expense) => {
      navigate(`/expenses/${expense.id}/view`);
    },
    [navigate]
  );
  const handleDelete = useCallback((id: string) => {
    setPendingDeleteId(id);
  }, []);
  const handleSort = useCallback(
    (col: string) => {
      if (sortBy === col) {
        setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortBy(col);
        setSortDir('asc');
      }
    },
    [sortBy]
  );

  async function confirmDelete() {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDeleteId(null);
    try {
      await remove(target.id);
      notifySuccess('هزینه حذف شد');
    } catch (err) {
      notifyError('خطا در حذف هزینه', String(err));
    }
  }

  const columns = [
    {
      key: 'date',
      label: 'تاریخ',
      align: 'start' as const,
      cell: (row: Expense) => (
        <span dir="ltr" style={{ fontSize: '14px' }}>
          {row.date}
        </span>
      ),
    },
    {
      key: 'category',
      label: 'دسته‌بندی',
      align: 'start' as const,
      cell: (row: Expense) => <span style={{ fontSize: '14px' }}>{row.category}</span>,
    },
    {
      key: 'description',
      label: 'توضیحات',
      align: 'start' as const,
      cell: (row: Expense) => <span style={{ fontSize: '14px' }}>{row.description ?? '—'}</span>,
    },
    {
      key: 'amount',
      label: 'مبلغ',
      align: 'end' as const,
      cell: (row: Expense) => (
        <span
          dir="ltr"
          style={{
            fontSize: '14px',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: '600',
            color: '#E4E4E7',
          }}
        >
          {commonConstants.money(row.amount_minor, row.currency === 'IRR' ? 0 : 2)} تومان
        </span>
      ),
    },
    {
      key: 'status',
      label: 'وضعیت',
      align: 'center' as const,
      cell: (row: Expense) => {
        const status =
          STATUS_CONFIG[row.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.draft;
        return (
          <span
            style={{
              fontSize: '12px',
              fontWeight: '600',
              background: status.bg,
              color: status.text,
              padding: '2px 8px',
              borderRadius: '6px',
            }}
          >
            {status.label}
          </span>
        );
      },
    },
  ];

  return (
    <CommonPageShell>
      <PageHeader
        title="هزینه‌ها"
        subtitle="فهرست هزینه‌ها و مصروفات‌های ثبت‌شده"
        ctaLabel="هزینه جدید"
        onAdd={() => navigate('/expenses/new')}
      />

      <div style={{ marginBottom: '16px' }}>
        <KpiStrip
          cells={[
            { label: 'کل هزینه‌ها', value: expenses.length },
            { label: 'پیش‌نویس', value: statusCounts.draft },
            { label: 'ثبت‌شده', value: statusCounts.posted, variant: 'positive' },
            { label: 'برگشت شده', value: statusCounts.reversed, variant: 'negative' },
            { label: 'لغو شده', value: statusCounts.voided },
          ]}
        />
      </div>

      <TableCard
        toolbar={
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            filterGroups={[
              {
                label: 'وضعیت هزینه',
                value: statusFilter,
                onChange: setStatusFilter,
                options: STATUS_OPTIONS,
              },
            ]}
            count={filtered.length}
          />
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div style={{ color: '#E4E4E7', fontWeight: '600', fontSize: '13px' }}>
              نمایش ۱ تا {Math.min(pageSize, filtered.length)} از {filtered.length} هزینه
            </div>
            <div className="flex items-center gap-2" dir="ltr">
              <button
                type="button"
                disabled={true}
                style={{
                  color: '#9A9A9A',
                  background: 'transparent',
                  border: '1px solid #333333',
                  borderRadius: '6px',
                  padding: '6px 12px',
                  fontSize: '13px',
                  cursor: 'not-allowed',
                }}
              >
                قبلی
              </button>
              <button
                type="button"
                style={{
                  color: '#F2F2F2',
                  background: '#222222',
                  border: '1px solid #333333',
                  borderRadius: '6px',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: '600',
                }}
              >
                ۱
              </button>
              <button
                type="button"
                disabled={true}
                style={{
                  color: '#9A9A9A',
                  background: 'transparent',
                  border: '1px solid #333333',
                  borderRadius: '6px',
                  padding: '6px 12px',
                  fontSize: '13px',
                  cursor: 'not-allowed',
                }}
              >
                بعدی
              </button>
            </div>
          </div>
        }
      >
        <CommonDataTable
          rows={currentPageExpenses}
          columns={columns}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
          actions={{
            view: handleView,
            edit: handleEdit,
            delete: handleDelete,
            rowId: (row: Expense) => row.id,
          }}
          borderless
        />
      </TableCard>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="حذف هزینه"
        description={
          pendingDelete
            ? `هزینه «${pendingDelete.description ?? pendingDelete.category}» حذف شود؟ این کار قابل بازگشت نیست.`
            : undefined
        }
        confirmLabel="حذف"
        destructive
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDeleteId(null)}
      />
    </CommonPageShell>
  );
}
