import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { notifyError, notifySuccess } from '@/lib/notify';
import { useContactStore } from '@/stores/contactStore';
import type { Contact } from '@/types';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import TableToolbar from '@/components/shell/TableToolbar';
import TableCard from '@/components/shell/TableCard';
import KpiStrip from '@/components/shell/KpiStrip';
import CommonDataTable from '@/components/shell/CommonDataTable';
import commonConstants from '@/components/shell/commonConstants';
import { contactTypeLabel, TYPE_CONFIG, typeFor } from '@/components/contact/contactConstants';

const TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'همه انواع' },
  { value: 'customer', label: TYPE_CONFIG.customer.label },
  { value: 'supplier', label: TYPE_CONFIG.supplier.label },
  { value: 'both', label: TYPE_CONFIG.both.label },
];

export default function ContactListPage() {
  const { contacts, loadAll, delete: del } = useContactStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string | null>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const pageSize = 10;

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const pendingDelete = contacts.find(c => c.id === pendingDeleteId) ?? null;

  const filtered = useMemo(() => {
    let result = contacts.filter(c => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q);
      const matchesType = typeFilter === 'all' || c.type === typeFilter;
      return matchesSearch && matchesType;
    });
    if (sortBy) {
      result = [...result].sort((a, b) => {
        let cmp = 0;
        if (sortBy === 'name') {
          cmp = a.name.localeCompare(b.name, 'fa');
        } else if (sortBy === 'type') {
          cmp = contactTypeLabel(a.type).localeCompare(contactTypeLabel(b.type), 'fa');
        } else if (sortBy === 'email') {
          cmp = (a.email ?? '').localeCompare(b.email ?? '');
        } else if (sortBy === 'phone') {
          cmp = (a.phone ?? '').localeCompare(b.phone ?? '');
        } else if (sortBy === 'receivable_balance') {
          cmp = a.receivable_balance_minor - b.receivable_balance_minor;
        } else if (sortBy === 'payable_balance') {
          cmp = a.payable_balance_minor - b.payable_balance_minor;
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return result;
  }, [contacts, search, typeFilter, sortBy, sortDir]);

  const currentPageContacts = filtered.slice(0, pageSize);
  const totalValue = filtered.reduce((sum, c) => sum + c.receivable_balance_minor, 0);
  const payableValue = filtered.reduce((sum, c) => sum + c.payable_balance_minor, 0);
  const customerCount = filtered.filter(c => c.type === 'customer').length;
  const supplierCount = filtered.filter(c => c.type === 'supplier').length;

  const handleEdit = useCallback(
    (contact: Contact) => {
      navigate(`/contacts/${contact.id}/edit`);
    },
    [navigate]
  );
  const handleView = useCallback(
    (contact: Contact) => {
      navigate(`/contacts/${contact.id}/view`);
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
      notifySuccess('طرف حساب حذف شد');
    } catch (err) {
      notifyError('خطا در حذف طرف حساب', String(err));
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'نام',
      align: 'start' as const,
      cell: (row: Contact) => (
        <span style={{ fontSize: '14px', fontWeight: '500' }}>{row.name}</span>
      ),
    },
    {
      key: 'type',
      label: 'نوع',
      align: 'center' as const,
      cell: (row: Contact) => {
        const type = typeFor(row.type);
        return (
          <span
            style={{
              fontSize: '12px',
              fontWeight: '600',
              background: type.bg,
              color: type.text,
              padding: '2px 8px',
              borderRadius: '6px',
            }}
          >
            {type.label}
          </span>
        );
      },
    },
    {
      key: 'email',
      label: 'ایمیل',
      align: 'start' as const,
      cell: (row: Contact) => (
        <span style={{ fontSize: '14px', color: '#E4E4E7' }}>{row.email ?? '—'}</span>
      ),
    },
    {
      key: 'phone',
      label: 'تلفن',
      align: 'start' as const,
      cell: (row: Contact) => (
        <span style={{ fontSize: '14px', color: '#E4E4E7' }}>{row.phone ?? '—'}</span>
      ),
    },
  ];

  return (
    <CommonPageShell>
      <PageHeader
        title="طرف حساب‌ها"
        subtitle="فهرست مشتریان و تأمین‌کنندگان"
        ctaLabel="ثبت طرف حساب جدید"
        onAdd={() => navigate('/contacts/new')}
      />

      <div style={{ marginBottom: '16px' }}>
        <KpiStrip
          cells={[
            { label: 'کل طرف حساب‌ها', value: contacts.length },
            { label: 'مشتری', value: customerCount },
            { label: 'تأمین‌کننده', value: supplierCount, variant: 'positive' },
            { label: 'بدهی دریافتنی', value: commonConstants.money(totalValue, 0), variant: 'money' },
            { label: 'بدهی پرداختی', value: commonConstants.money(payableValue, 0), variant: 'negative' },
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
                label: 'نوع طرف حساب',
                value: typeFilter,
                onChange: setTypeFilter,
                options: TYPE_OPTIONS,
              },
            ]}
            count={filtered.length}
          />
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div style={{ color: '#E4E4E7', fontWeight: '600', fontSize: '13px' }}>
              نمایش ۱ تا {Math.min(pageSize, filtered.length)} از {filtered.length} طرف حساب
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
          rows={currentPageContacts}
          columns={columns}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
          actions={{
            view: handleView,
            edit: handleEdit,
            delete: handleDelete,
            rowId: (row: Contact) => row.id,
          }}
          borderless
        />
      </TableCard>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="حذف طرف حساب"
        description={
          pendingDelete ? `«${pendingDelete.name}» حذف شود؟ این کار قابل بازگشت نیست.` : undefined
        }
        confirmLabel="حذف"
        destructive
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDeleteId(null)}
      />
    </CommonPageShell>
  );
}
