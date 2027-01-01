import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccountsStore } from '@/stores/accountsStore';
import EmptyState from '@/components/ui/EmptyState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { notifyError, notifySuccess } from '@/lib/notify';
import { toPersianDigits } from '@/lib/formatMoney';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import TableToolbar from '@/components/shell/TableToolbar';
import TableCard from '@/components/shell/TableCard';
import KpiStrip from '@/components/shell/KpiStrip';
import AccountTree, { filterAccounts } from '@/components/accounts/AccountTree';
import commonConstants from '@/components/shell/commonConstants';
import { TYPE_CONFIG } from '@/components/accounts/accountsConstants';

interface Counts {
  total: number;
  asset: number;
  liability: number;
  equity: number;
  revenue: number;
  expense: number;
}

const TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'همه انواع' },
  { value: 'asset', label: TYPE_CONFIG.asset.label },
  { value: 'liability', label: TYPE_CONFIG.liability.label },
  { value: 'equity', label: TYPE_CONFIG.equity.label },
  { value: 'revenue', label: TYPE_CONFIG.revenue.label },
  { value: 'expense', label: TYPE_CONFIG.expense.label },
];

export default function ChartOfAccountsPage() {
  const { accounts, load, del } = useAccountsStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const pendingDelete = accounts.find(a => a.id === pendingDeleteId) ?? null;

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(
    () => filterAccounts(accounts, search, typeFilter),
    [accounts, search, typeFilter]
  );

  const counts: Counts = useMemo(
    () =>
      accounts.reduce<Counts>(
        (acc, account) => {
          acc[account.account_type] += 1;
          return acc;
        },
        {
          total: accounts.length,
          asset: 0,
          liability: 0,
          equity: 0,
          revenue: 0,
          expense: 0,
        }
      ),
    [accounts]
  );

  const handleAdd = useCallback(() => {
    navigate('/accounts/new');
  }, [navigate]);

  const handleEdit = useCallback(
    (id: string) => {
      navigate(`/accounts/${id}/edit`);
    },
    [navigate]
  );

  const handleDelete = useCallback((id: string) => {
    setPendingDeleteId(id);
  }, []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDeleteId(null);
    try {
      await del(target.id);
      notifySuccess('حساب حذف شد');
    } catch (err) {
      notifyError('خطا در حذف حساب', String(err));
    }
  }

  return (
    <CommonPageShell>
      <PageHeader
        title="حساب‌ها"
        subtitle="مشاهده، جستجو و فیلترینگ حساب‌های دفتر کل"
        ctaLabel="افزودن حساب جدید"
        onAdd={handleAdd}
      />

      <div style={{ marginBottom: '16px' }}>
        <KpiStrip
          cells={[
            { label: 'کل حساب‌ها', value: toPersianDigits(counts.total) },
            { label: 'دارایی', value: toPersianDigits(counts.asset), variant: 'positive' },
            { label: 'بدهی', value: toPersianDigits(counts.liability) },
            { label: 'حقوق مالکانه', value: toPersianDigits(counts.equity) },
            { label: 'درآمد', value: toPersianDigits(counts.revenue) },
            { label: 'هزینه', value: toPersianDigits(counts.expense), variant: 'warning' },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center' }}>
          <EmptyState
            title="حساب یافت نشد"
            description="جستجو یا فیلترها را تغییر دهید، یا یک حساب جدید اضافه کنید."
            action={
              <button type="button" onClick={handleAdd} style={commonConstants.amberBtnStyle}>
                افزودن حساب جدید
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
                  label: 'نوع حساب',
                  value: typeFilter,
                  onChange: setTypeFilter,
                  options: TYPE_OPTIONS,
                },
              ]}
              count={filtered.length}
            />
          }
        >
          <AccountTree
            accounts={filtered}
            search={search}
            typeFilter={typeFilter}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </TableCard>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="حذف حساب"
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
