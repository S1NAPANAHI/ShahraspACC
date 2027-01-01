import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useProductStore } from '@/stores/productStore';
import { useAccountsStore } from '@/stores/accountsStore';
import ProductEditorForm from '@/components/product/ProductEditorForm';
import ProductEditorView from '@/components/product/ProductEditorView';
import commonConstants from '@/components/shell/commonConstants';

export default function ProductEditorPage() {
  const { current, loadOne, create, update, loading, error } = useProductStore();
  const loadAccounts = useAccountsStore(s => s.load);
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isEdit = Boolean(id);
  const initialMode = location.pathname.includes('/view')
    ? 'view'
    : location.pathname.includes('/edit')
      ? 'edit'
      : 'add';
  const [viewMode, setViewMode] = useState<'add' | 'view' | 'edit'>(initialMode);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  useEffect(() => {
    if (isEdit && id) void loadOne(id);
  }, [isEdit, id, loadOne]);

  const handleSave = useCallback(
    (input: { id?: string } & any) => {
      if (isEdit && input.id) {
        void update(input as { id: string } & any);
      } else {
        void create(input as any);
      }
      setViewMode('add');
      navigate('/products');
    },
    [isEdit, create, update, navigate]
  );

  const handleCancel = useCallback(() => {
    setViewMode('add');
    navigate('/products');
  }, [navigate]);

  const handleEdit = useCallback(() => {
    setViewMode('edit');
  }, []);

  const handleBack = useCallback(() => {
    navigate('/products');
  }, [navigate]);

  if (loading && !current) {
    return <p style={{ color: commonConstants.MUTED }}>در حال بارگذاری…</p>;
  }
  if (error) {
    return (
      <p
        style={{
          color: commonConstants.RED_TEXT,
          background: commonConstants.RED_BG,
          border: `1px solid ${commonConstants.RED_TEXT}`,
          borderRadius: '10px',
          padding: '12px 16px',
        }}
      >
        خطا: {error}
      </p>
    );
  }

  const product = current;
  const showView = viewMode === 'view';

  return (
    <div
      className="min-h-screen"
      dir="rtl"
      lang="fa"
      style={{ ...commonConstants.pageTextStyle }}
    >
      <div className="max-w-5xl mx-auto px-6 py-8">
        {showView && product ? (
          <ProductEditorView product={product} onEdit={handleEdit} onBack={handleBack} />
        ) : (
          <ProductEditorForm
            mode={viewMode === 'edit' ? 'edit' : 'add'}
            product={product}
            busy={loading}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        )}
      </div>
    </div>
  );
}
