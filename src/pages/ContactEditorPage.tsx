import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useContactStore } from '@/stores/contactStore';
import ContactEditorForm from '@/components/contact/ContactEditorForm';
import ContactEditorView from '@/components/contact/ContactEditorView';
import commonConstants from '@/components/shell/commonConstants';

export default function ContactEditorPage() {
  const { currentContact, contacts, loadOne, loadAll, create, update, loading, error } =
    useContactStore();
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
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (isEdit && id) void loadOne(id);
  }, [isEdit, id, loadOne]);

  const contactIds = contacts.map(c => c.id);
  const currentIndex = contactIds.indexOf(id ?? '');
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < contactIds.length - 1;
  const prevId = hasPrev ? contactIds[currentIndex - 1] : null;
  const nextId = hasNext ? contactIds[currentIndex + 1] : null;

  const handlePrev = useCallback(() => {
    if (!prevId) return;
    navigate(`/contacts/${prevId}/view`);
  }, [prevId, navigate]);

  const handleNext = useCallback(() => {
    if (!nextId) return;
    navigate(`/contacts/${nextId}/view`);
  }, [nextId, navigate]);

  const handleSave = useCallback(
    async (input: { id?: string } & any) => {
      if (isEdit && input.id) {
        await update(input as { id: string } & any);
      } else {
        await create(input as any);
      }
      setViewMode('add');
      navigate('/contacts');
    },
    [isEdit, create, update, navigate]
  );

  const handleCancel = useCallback(() => {
    setViewMode('add');
    navigate('/contacts');
  }, [navigate]);

  const handleEdit = useCallback(() => {
    setViewMode('edit');
  }, []);

  const handleBack = useCallback(() => {
    navigate('/contacts');
  }, [navigate]);

  if (loading && !currentContact) {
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

  const contact = currentContact;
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
          {showView && contact ? (
            <ContactEditorView
              contact={contact}
              onEdit={handleEdit}
              onBack={handleBack}
              onPrev={handlePrev}
              onNext={handleNext}
              hasPrev={hasPrev}
              hasNext={hasNext}
              currentIndex={currentIndex}
              totalCount={contactIds.length}
            />
          ) : (
            <ContactEditorForm
              mode={viewMode === 'edit' ? 'edit' : 'add'}
              initial={contact}
              busy={loading}
              onSave={handleSave}
              onCancel={handleCancel}
            />
          )}
        </div>
      </div>
    </div>
  );
}
