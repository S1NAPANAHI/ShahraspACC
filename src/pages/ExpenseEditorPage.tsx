import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useExpenseStore } from '@/stores/expenseStore';
import ExpenseForm from '@/components/expense/ExpenseForm';
import type { CreateExpenseInput, ExpenseStatus } from '@/types/expense';
import commonConstants from '@/components/shell/commonConstants';

export default function ExpenseEditorPage() {
  const { current, loadOne, create, update, loading, error } = useExpenseStore();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const initialMode = id ? 'view' : 'add';
  const [viewMode, setViewMode] = useState<'add' | 'view' | 'edit'>(initialMode);

  useEffect(() => {
    if (id) void loadOne(id);
  }, [id, loadOne]);

  const handleSave = useCallback(
    async (input: { id?: string } & CreateExpenseInput & { status?: ExpenseStatus }) => {
      if (viewMode === 'edit' && input.id) {
        await update(input as { id: string } & Parameters<typeof update>[0]);
      } else {
        await create(input);
      }
      setViewMode('add');
      navigate('/expenses');
    },
    [viewMode, create, update, navigate]
  );

  const handleCancel = useCallback(() => {
    setViewMode('add');
    navigate('/expenses');
  }, [navigate]);

  const handleEdit = useCallback(() => {
    setViewMode('edit');
  }, []);

  const handleBack = useCallback(() => {
    navigate('/expenses');
  }, [navigate]);

  if (loading && !current && viewMode !== 'add') {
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

  const expense = current;
  const showView = viewMode === 'view';

  return (
    <div
      className="min-h-screen"
      dir="rtl"
      lang="fa"
      style={{ ...commonConstants.pageTextStyle, overflowY: showView ? 'hidden' : 'auto' }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        <div className="w-full px-6 py-8">
          {showView && expense ? (
            <>
              <div style={{ marginBottom: '24px' }}>
                <h2
                  style={{
                    color: '#F4F4F5',
                    fontSize: '20px',
                    fontWeight: '700',
                    margin: 0,
                    letterSpacing: '-0.02em',
                  }}
                >
                  مشاهده جزئیات هزینه
                </h2>
                <p style={{ color: '#A1A1AA', fontSize: '13px', margin: '6px 0 0 0' }}>
                  نمایش زیرساختی و خواندنی مشخصات هزینه
                </p>
              </div>
              <div
                className="bg-[#121418] border border-white/10 rounded-2xl p-6 mb-6"
                style={{ borderRadius: '20px' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '16px',
                      marginBottom: '10px',
                    }}
                  >
                    <span style={{ color: '#71717A', fontSize: '13px', fontWeight: '500' }}>
                      تاریخ
                    </span>
                    <div style={{ color: '#F4F4F5', fontSize: '14px' }}>{expense.date}</div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '16px',
                      marginBottom: '10px',
                    }}
                  >
                    <span style={{ color: '#71717A', fontSize: '13px', fontWeight: '500' }}>
                      دسته‌بندی
                    </span>
                    <div style={{ color: '#F4F4F5', fontSize: '14px' }}>{expense.category}</div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '16px',
                      marginBottom: '10px',
                    }}
                  >
                    <span style={{ color: '#71717A', fontSize: '13px', fontWeight: '500' }}>
                      توضیحات
                    </span>
                    <div style={{ color: '#F4F4F5', fontSize: '14px' }}>
                      {expense.description ?? '—'}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '16px',
                      marginBottom: '10px',
                    }}
                  >
                    <span style={{ color: '#71717A', fontSize: '13px', fontWeight: '500' }}>
                      مبلغ
                    </span>
                    <div
                      style={{
                        color: '#F4F4F5',
                        fontSize: '14px',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                      dir="ltr"
                    >
                      {expense.amount_minor} تومان
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '16px',
                      marginBottom: '10px',
                    }}
                  >
                    <span style={{ color: '#71717A', fontSize: '13px', fontWeight: '500' }}>
                      وضعیت
                    </span>
                    <div style={{ color: '#F4F4F5', fontSize: '14px' }}>{expense.status}</div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '16px',
                      marginBottom: '10px',
                    }}
                  >
                    <span style={{ color: '#71717A', fontSize: '13px', fontWeight: '500' }}>
                      مرجع
                    </span>
                    <div style={{ color: '#F4F4F5', fontSize: '14px' }}>
                      {expense.reference ?? '—'}
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={handleBack}
                  style={{
                    background: 'transparent',
                    color: '#A1A1AA',
                    borderRadius: '10px',
                    padding: '10px 18px',
                    fontSize: '14px',
                    fontWeight: '600',
                    border: '1px solid rgba(255,255,255,0.10)',
                    cursor: 'pointer',
                  }}
                >
                  بازگشت به لیست
                </button>
                <button
                  type="button"
                  onClick={handleEdit}
                  style={{
                    background: 'transparent',
                    color: '#F59E0B',
                    borderRadius: '10px',
                    padding: '10px 18px',
                    fontSize: '14px',
                    fontWeight: '700',
                    border: '1px solid rgba(245,158,11,0.45)',
                    cursor: 'pointer',
                  }}
                >
                  ویرایش هزینه
                </button>
              </div>
            </>
          ) : (
            <ExpenseForm
              expense={viewMode === 'edit' && expense ? expense : undefined}
              onSave={handleSave}
              onCancel={handleCancel}
              busy={loading}
            />
          )}
        </div>
      </div>
    </div>
  );
}
