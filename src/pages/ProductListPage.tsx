import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { notifyError, notifySuccess } from '@/lib/notify';
import { useProductStore } from '@/stores/productStore';
import type { Product } from '@/types/product';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import TableToolbar from '@/components/shell/TableToolbar';
import TableCard from '@/components/shell/TableCard';
import KpiStrip from '@/components/shell/KpiStrip';
import CommonDataTable from '@/components/shell/CommonDataTable';
import commonConstants from '@/components/shell/commonConstants';
import { categoryLabel } from '@/components/product/productConstants';

const CATEGORY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'همه دسته‌بندی‌ها' },
  { value: 'goods', label: 'کالا' },
  { value: 'service', label: 'خدمات' },
];

const ACTIVE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'همه وضعیت‌ها' },
  { value: 'true', label: 'موجود' },
  { value: 'false', label: 'ناموجود' },
];

export default function ProductListPage() {
  const { products, loadAll, remove } = useProductStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string | null>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const pageSize = 10;

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const pendingDelete = products.find(p => p.id === pendingDeleteId) ?? null;

  const filtered = useMemo(() => {
    let result = products.filter(p => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q || p.name.toLowerCase().includes(q) || (p.sku ?? '').toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
      const matchesActive =
        activeFilter === 'all' ||
        (p.is_active ? activeFilter === 'true' : activeFilter === 'false');
      return matchesSearch && matchesCategory && matchesActive;
    });
    if (sortBy) {
      result = [...result].sort((a, b) => {
        let cmp = 0;
        if (sortBy === 'name') {
          cmp = a.name.localeCompare(b.name, 'fa');
        } else if (sortBy === 'sku') {
          cmp = (a.sku ?? '').localeCompare(b.sku ?? '');
        } else if (sortBy === 'sale_price') {
          cmp = a.sale_price_minor - b.sale_price_minor;
        } else if (sortBy === 'purchase_price') {
          cmp = a.purchase_price_minor - b.purchase_price_minor;
        } else if (sortBy === 'category') {
          cmp = categoryLabel(a.category).localeCompare(categoryLabel(b.category), 'fa');
        } else if (sortBy === 'status') {
          cmp = Number(a.is_active) - Number(b.is_active);
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return result;
  }, [products, search, categoryFilter, activeFilter, sortBy, sortDir]);

  const currentPageProducts = filtered.slice(0, pageSize);
  const totalValue = filtered.reduce((sum, p) => sum + p.sale_price_minor, 0);
  const activeCount = filtered.filter(p => p.is_active).length;

  const handleEdit = useCallback(
    (product: Product) => {
      navigate(`/products/${product.id}/edit`);
    },
    [navigate]
  );
  const handleView = useCallback(
    (product: Product) => {
      navigate(`/products/${product.id}/view`);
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
      notifySuccess('محصول/خدمت حذف شد');
    } catch (err) {
      notifyError('خطا در حذف محصول/خدمت', String(err));
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'نام',
      align: 'start' as const,
      cell: (row: Product) => (
        <span style={{ fontSize: '14px', fontWeight: '500' }}>{row.name}</span>
      ),
    },
    {
      key: 'sku',
      label: 'کد',
      align: 'center' as const,
      cell: (row: Product) => (
        <span
          dir="ltr"
          style={{
            fontSize: '12px',
            fontVariantNumeric: 'tabular-nums',
            color: '#E4E4E7',
            background: commonConstants.ZINC_BG,
            padding: '2px 8px',
            borderRadius: '6px',
            letterSpacing: '0.05em',
          }}
        >
          {row.sku ?? '—'}
        </span>
      ),
    },
    {
      key: 'category',
      label: 'دسته‌بندی',
      align: 'center' as const,
      cell: (row: Product) => {
        const cat = row.category === 'goods' ? 'کالا' : 'خدمات';
        const bg =
          row.category === 'goods' ? 'rgba(99, 102, 241, 0.12)' : 'rgba(16, 185, 129, 0.12)';
        const text = row.category === 'goods' ? '#818CF8' : '#34D399';
        return (
          <span
            style={{
              fontSize: '12px',
              fontWeight: '600',
              background: bg,
              color: text,
              padding: '2px 8px',
              borderRadius: '6px',
            }}
          >
            {cat}
          </span>
        );
      },
    },
    {
      key: 'sale_price',
      label: 'قیمت فروش',
      align: 'end' as const,
      cell: (row: Product) => (
        <span
          dir="ltr"
          style={{
            fontSize: '14px',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: '600',
            color: '#E4E4E7',
          }}
        >
          {commonConstants.money(row.sale_price_minor, 0)} تومان
        </span>
      ),
    },
    {
      key: 'status',
      label: 'وضعیت',
      align: 'center' as const,
      cell: (row: Product) => {
        const status = row.is_active ? 'موجود' : 'ناموجود';
        const bg = row.is_active ? 'rgba(16, 185, 129, 0.12)' : 'rgba(161, 161, 161, 0.12)';
        const text = row.is_active ? '#34D399' : '#A1A1AA';
        return (
          <span
            style={{
              fontSize: '12px',
              fontWeight: '600',
              background: bg,
              color: text,
              padding: '2px 8px',
              borderRadius: '6px',
            }}
          >
            {status}
          </span>
        );
      },
    },
  ];

  return (
    <CommonPageShell>
      <PageHeader
        title="محصولات و خدمات"
        subtitle="فهرست کالا و خدمات ثبت‌شده در انبار"
        ctaLabel="ثبت محصول/خدمت جدید"
        onAdd={() => navigate('/products/new')}
      />

      <div style={{ marginBottom: '16px' }}>
        <KpiStrip
          cells={[
            { label: 'کل محصولات و خدمات', value: filtered.length },
            { label: 'موجود', value: activeCount, variant: 'positive' },
            { label: 'ناموجود', value: filtered.length - activeCount },
            { label: 'مبلغ فروش', value: commonConstants.money(totalValue, 0), variant: 'money' },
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
                label: 'دسته‌بندی',
                value: categoryFilter,
                onChange: setCategoryFilter,
                options: CATEGORY_OPTIONS,
              },
              {
                label: 'وضعیت',
                value: activeFilter,
                onChange: setActiveFilter,
                options: ACTIVE_OPTIONS,
              },
            ]}
            count={filtered.length}
          />
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div style={{ color: '#E4E4E7', fontWeight: '600', fontSize: '13px' }}>
              نمایش ۱ تا {Math.min(pageSize, filtered.length)} از {filtered.length} محصول/خدمت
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
          rows={currentPageProducts}
          columns={columns}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
          actions={{
            view: handleView,
            edit: handleEdit,
            delete: handleDelete,
            rowId: (row: Product) => row.id,
          }}
          borderless
        />
      </TableCard>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="حذف محصول/خدمت"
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
