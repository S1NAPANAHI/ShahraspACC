import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { notifyError, notifySuccess } from '@/lib/notify';
import { useInvoiceStore } from '@/stores/invoiceStore';
import type { Invoice } from '@/types';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import TableToolbar from '@/components/shell/TableToolbar';
import TableCard from '@/components/shell/TableCard';
import KpiStrip from '@/components/shell/KpiStrip';
import CommonDataTable from '@/components/shell/CommonDataTable';
import commonConstants from '@/components/shell/commonConstants';
import invoiceConstants from '@/components/invoice/invoiceConstants';

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'همه وضعیت‌ها' },
  { value: 'draft', label: invoiceConstants.STATUS_CONFIG.draft.label },
  { value: 'sent', label: invoiceConstants.STATUS_CONFIG.sent.label },
  { value: 'paid', label: invoiceConstants.STATUS_CONFIG.paid.label },
  { value: 'cancelled', label: invoiceConstants.STATUS_CONFIG.cancelled.label },
];

export default function InvoiceListPage() {
  const { invoices, loadAll, delete: del } = useInvoiceStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string | null>('number');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const pageSize = 10;

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const pendingDelete = invoices.find(i => i.id === pendingDeleteId) ?? null;

  const filtered = useMemo(() => {
    let result = invoices.filter(i => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q || i.number.toLowerCase().includes(q) || i.buyerName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
    if (sortBy) {
      result = [...result].sort((a, b) => {
        let cmp = 0;
        if (sortBy === 'number') {
          cmp = a.number.localeCompare(b.number, 'fa');
        } else if (sortBy === 'date') {
          cmp = a.date.localeCompare(b.date);
        } else if (sortBy === 'due_date') {
          cmp = (a.due_date || '').localeCompare(b.due_date || '');
        } else if (sortBy === 'customer_name') {
          cmp = a.buyerName.localeCompare(b.buyerName, 'fa');
        } else if (sortBy === 'status') {
          cmp = a.status.localeCompare(b.status);
        } else if (sortBy === 'total_minor') {
          cmp = a.net_invoice_minor - b.net_invoice_minor;
        } else if (sortBy === 'amount_due_minor') {
          cmp = a.amount_due_minor - b.amount_due_minor;
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return result;
  }, [invoices, search, statusFilter, sortBy, sortDir]);

  const currentPageInvoices = filtered.slice(0, pageSize);
  const totalValue = filtered.reduce((sum, i) => sum + i.net_invoice_minor, 0);
  const draftCount = filtered.filter(i => i.status === 'draft').length;
  const sentCount = filtered.filter(i => i.status === 'sent').length;
  const paidCount = filtered.filter(i => i.status === 'paid').length;

  const handleEdit = useCallback(
    (invoice: Invoice) => {
      navigate(`/invoices/${invoice.id}/edit`);
    },
    [navigate]
  );
  const handleView = useCallback(
    (invoice: Invoice) => {
      navigate(`/invoices/${invoice.id}/view`);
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
      await del(target.id);
      notifySuccess('فاکتور حذف شد');
    } catch (err) {
      notifyError('خطا در حذف فاکتور', String(err));
    }
  }

  const columns = [
    {
      key: 'number',
      label: 'شماره',
      align: 'start' as const,
      cell: (row: Invoice) => (
        <span style={{ fontSize: '14px', fontWeight: '500' }}>{row.number}</span>
      ),
    },
    {
      key: 'date',
      label: 'تاریخ',
      align: 'start' as const,
      cell: (row: Invoice) => (
        <span dir="ltr" style={{ fontSize: '14px' }}>
          {row.date}
        </span>
      ),
    },
    {
      key: 'customer_name',
      label: 'مشتری',
      align: 'start' as const,
      cell: (row: Invoice) => <span style={{ fontSize: '14px' }}>{row.buyerName}</span>,
    },
    {
      key: 'total_minor',
      label: 'مبلغ',
      align: 'end' as const,
      cell: (row: Invoice) => (
        <span
          dir="ltr"
          style={{
            fontSize: '14px',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: '600',
            color: '#E4E4E7',
            whiteSpace: 'nowrap',
          }}
        >
          {commonConstants.money(row.net_invoice_minor, 0)} تومان
        </span>
      ),
    },
    {
      key: 'status',
      label: 'وضعیت',
      align: 'center' as const,
      cell: (row: Invoice) => {
        const status =
          invoiceConstants.STATUS_CONFIG[
            row.status as keyof typeof invoiceConstants.STATUS_CONFIG
          ] ?? invoiceConstants.STATUS_CONFIG.draft;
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
        title="فاکتورها"
        subtitle="فهرست فاکتورهای صادرشدة"
        ctaLabel="ثبت فاکتور جدید"
        onAdd={() => navigate('/invoices/new')}
      />

      <div style={{ marginBottom: '16px' }}>
        <KpiStrip
          cells={[
            { label: 'کل فاکتورها', value: invoices.length },
            { label: 'پیش‌نویس', value: draftCount },
            { label: 'ارسال‌شده', value: sentCount },
            { label: 'پرداخت‌شده', value: paidCount, variant: 'positive' },
            { label: 'مبلغ کل', value: commonConstants.money(totalValue, 0), variant: 'money' },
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
                label: 'وضعیت فاکتور',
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
              نمایش ۱ تا {Math.min(pageSize, filtered.length)} از {filtered.length} فاکتور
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
          rows={currentPageInvoices}
          columns={columns}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
          actions={{
            view: handleView,
            edit: handleEdit,
            delete: handleDelete,
            rowId: (row: Invoice) => row.id,
          }}
          borderless
        />
      </TableCard>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="حذف فاکتور"
        description={
          pendingDelete ? `«${pendingDelete.number}» حذف شود؟ این کار قابل بازگشت نیست.` : undefined
        }
        confirmLabel="حذف"
        destructive
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDeleteId(null)}
      />
    </CommonPageShell>
  );
}
