import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useChequeStore } from '@/stores/chequeStore';
import ChequeForm from '@/components/cheques/ChequeForm';
import type { CreateChequeInput } from '@/types/cheque';
import commonConstants from '@/components/shell/commonConstants';
import CommonPageShell from '@/components/shell/CommonPageShell';
import { ArrowLeft } from 'lucide-react';

export default function ChequeEditorPage() {
  const { current, loadOne, create, update, loading, error } = useChequeStore();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const initialMode = id ? 'view' : 'add';
  const [viewMode, setViewMode] = useState<'add' | 'view' | 'edit'>(initialMode);

  useEffect(() => {
    if (id) void loadOne(id);
  }, [id, loadOne]);

  const handleSave = useCallback(
    async (input: CreateChequeInput & { id?: string; status?: any }) => {
      if (viewMode === 'edit' && input.id) {
        await update(input as any);
      } else {
        await create(input);
      }
      setViewMode('add');
      navigate('/cheques');
    },
    [viewMode, create, update, navigate]
  );

  const handleCancel = useCallback(() => {
    setViewMode('add');
    navigate('/cheques');
  }, [navigate]);
  const handleEdit = useCallback(() => setViewMode('edit'), []);
  const handleBack = useCallback(() => navigate('/cheques'), [navigate]);

  if (loading && !current && viewMode !== 'add')
    return <p style={{ color: commonConstants.MUTED }}>در حال بارگذاری…</p>;
  if (error) return <p style={{ color: '#EF4444' }}>خطا: {error}</p>;

  const cheque = current;
  const isEdit = viewMode === 'edit';
  const isView = viewMode === 'view';
  const title = isEdit ? 'ویرایش چک' : isView ? 'مشاهده چک' : 'چک جدید';

  return (
    <CommonPageShell>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <button
            onClick={handleBack}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#A1A1AA',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ArrowLeft className="size-5" style={{ width: 18, height: 18 }} />
          </button>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h2
              style={{
                color: '#FFFFFF',
                fontSize: '24px',
                fontWeight: '700',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              {title}
            </h2>
            <p style={{ color: '#A1A1AA', fontSize: '14px', margin: '6px 0 0 0' }}>
              {isView ? 'جزئیات چک انتخاب‌شده' : isEdit ? 'ویرایش اطلاعات چک' : 'ثبت چک جدید'}
            </p>
          </div>
          {isEdit && (
            <button
              onClick={handleEdit}
              style={{
                background: 'transparent',
                border: '1px solid rgba(224, 160, 48, 0.3)',
                color: '#E0A030',
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ویرایش
            </button>
          )}
        </div>

        <div style={{ background: '#2D2D2D', borderRadius: '14px', padding: '24px' }}>
          <ChequeForm
            cheque={isEdit && cheque ? cheque : undefined}
            onSave={handleSave}
            onCancel={handleCancel}
            busy={loading}
          />
        </div>
      </div>
    </CommonPageShell>
  );
}
