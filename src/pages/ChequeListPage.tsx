import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChequeStore } from '@/stores/chequeStore';
import type { Cheque } from '@/types/cheque';
import { STATUS_CONFIG } from '@/components/cheques/chequesConstants';
import commonConstants from '@/components/shell/commonConstants';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import TableToolbar from '@/components/shell/TableToolbar';
import TableCard from '@/components/shell/TableCard';
import CommonDataTable from '@/components/shell/CommonDataTable';
import EmptyState from '@/components/ui/EmptyState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatMoneyPlain, toPersianDigits } from '@/lib/formatMoney';
import { formatJalali } from '@/components/ui/jalali';

const formatAmount = (minor: number): string =>
  `${toPersianDigits(formatMoneyPlain(minor, 0, 'en-US'))}`;

const formatDate = (iso: string): string => formatJalali(new Date(iso));

const FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'همه وضعیت‌ها' },
  { value: 'issued', label: 'صادرشده' },
  { value: 'deposited', label: 'واریز شده' },
  { value: 'cleared', label: 'پاس شده' },
  { value: 'bounced', label: 'برگشتی' },
  { value: 'returned', label: 'عادت شده' },
  { value: 'voided', label: 'لغو شده' },
];

const DIRECTION_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'همه جهت‌ها' },
  { value: 'receivable', label: 'دریافتنی' },
  { value: 'payable', label: 'پرداختنی' },
];

export default function ChequeListPage() {
  const { cheques, loadAll, remove } = useChequeStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dirFilter, setDirFilter] = useState<string>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const filtered = useMemo(() => {
    return cheques.filter(c => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        c.cheque_number.toLowerCase().includes(q) ||
        c.party.toLowerCase().includes(q) ||
        c.bank.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      const matchesDir = dirFilter === 'all' || c.direction === dirFilter;
      return matchesSearch && matchesStatus && matchesDir;
    });
  }, [cheques, search, statusFilter, dirFilter]);

  const pendingDelete = cheques.find(c => c.id === pendingDeleteId) ?? null;

  const columns = [
    {
      key: 'cheque_number',
      label: 'شماره چک',
      align: 'start' as const,
      cell: (row: Cheque) => (
        <span dir="ltr" style={{ fontVariantNumeric: 'tabular-nums', color: '#E4E4E7' }}>
          {row.cheque_number}
        </span>
      ),
    },
    {
      key: 'direction',
      label: 'جهت',
      align: 'center' as const,
      cell: (row: Cheque) => (
        <span style={{ color: '#F2F2F2', fontSize: '14px', fontWeight: '500' }}>
          {row.direction === 'receivable' ? 'دریافتنی' : 'پرداختنی'}
        </span>
      ),
    },
    {
      key: 'party',
      label: 'شخص',
      align: 'start' as const,
      cell: (row: Cheque) => <span style={{ color: '#F2F2F2', fontSize: '14px' }}>{row.party}</span>,
    },
    {
      key: 'bank',
      label: 'بانک',
      align: 'start' as const,
      cell: (row: Cheque) => <span style={{ color: '#F2F2F2', fontSize: '14px' }}>{row.bank}</span>,
    },
    {
      key: 'amount',
      label: 'مبلغ',
      align: 'end' as const,
      cell: (row: Cheque) => (
        <span dir="ltr" style={{ fontVariantNumeric: 'tabular-nums', color: '#F2F2F2', fontSize: '14px' }}>
          {formatAmount(row.amount_minor)}
        </span>
      ),
    },
    {
      key: 'due_date',
      label: 'سررسید',
      align: 'center' as const,
      cell: (row: Cheque) => (
        <span dir="ltr" style={{ color: '#F2F2F2', fontSize: '14px', fontVariantNumeric: 'tabular-nums' }}>
          {formatDate(row.due_date)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'وضعیت',
      align: 'center' as const,
      cell: (row: Cheque) => {
        const st = STATUS_CONFIG[row.status];
        return (
          <span
            style={{
              background: st.bg,
              color: st.text,
              padding: '2px 8px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: '600',
              whiteSpace: 'nowrap',
            }}
          >
            {st.label}
          </span>
        );
      },
    },
  ];

  const handleView = useCallback((row: Cheque) => navigate(`/cheques/${row.id}/view`), [navigate]);
  const handleEdit = useCallback((row: Cheque) => navigate(`/cheques/${row.id}/edit`), [navigate]);
  const handleDelete = useCallback((id: string) => setPendingDeleteId(id), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDeleteId(null);
    try {
      await remove(target.id);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <CommonPageShell>
      <PageHeader
        title="چک‌ها"
        subtitle="مدیریت چک‌های دریافتنی و پرداختنی"
        ctaLabel="چک جدید"
        onAdd={() => navigate('/cheques/new')}
      />

      {filtered.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center' }}>
          <EmptyState
            title="چک یافت نشد"
            description="جستجو یا فیلترها را تغییر دهید، یا یک چک جدید اضافه کنید."
            action={
              <button
                type="button"
                onClick={() => navigate('/cheques/new')}
                style={commonConstants.amberBtnStyle}
              >
                چک جدید
              </button>
            }
          />
        </div>
      ) : (
        <TableCard
          toolbar={
            <TableToolbar
              search={search}
              onSearchChange={setSearch}
              filterGroups={[
                {
                  label: 'وضعیت',
                  value: statusFilter,
                  onChange: setStatusFilter,
                  options: FILTER_OPTIONS,
                },
                {
                  label: 'جهت',
                  value: dirFilter,
                  onChange: setDirFilter,
                  options: DIRECTION_OPTIONS,
                },
              ]}
              count={filtered.length}
            />
          }
        >
          <CommonDataTable
            rows={filtered}
            columns={columns}
            actions={{
              view: handleView,
              edit: handleEdit,
              delete: handleDelete,
              rowId: (row: Cheque) => row.id,
            }}
          />
        </TableCard>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="حذف چک"
        description={
          pendingDelete ? `چک «${pendingDelete.cheque_number}» حذف شود؟ این کار قابل بازگشت نیست.` : undefined
        }
        confirmLabel="حذف"
        destructive
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDeleteId(null)}
      />
    </CommonPageShell>
  );
}
