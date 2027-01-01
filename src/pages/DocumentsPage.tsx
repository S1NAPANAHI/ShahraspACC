import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useDocumentStore } from '@/stores/documentStore';
import constants, { type DocumentsSortBy } from '@/components/documents/documentsConstants';
import DocumentsDataTable from '@/components/documents/DocumentsDataTable';
import DocumentsEditDialog from '@/components/documents/DocumentsEditDialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import type { Document, UpdateDocumentInput } from '@/types/document';
import CommonPageShell from '@/components/shell/CommonPageShell';
import PageHeader from '@/components/shell/PageHeader';
import TableCard from '@/components/shell/TableCard';

const inputStyle = {
  background: '#1A1A1A',
  border: '1px solid #3A3A3A',
  color: '#F2F2F2',
  borderRadius: '8px',
  padding: '0 10px',
  fontSize: '13px',
  outline: 'none',
} as const;

export default function DocumentsPage() {
  const documents = useDocumentStore(s => s.documents);
  const loading = useDocumentStore(s => s.loading);
  const error = useDocumentStore(s => s.error);
  const create = useDocumentStore(s => s.create);
  const update = useDocumentStore(s => s.update);
  const remove = useDocumentStore(s => s.remove);
  const loadAll = useDocumentStore(s => s.loadAll);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<DocumentsSortBy>('title');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [deleting, setDeleting] = useState<Document | null>(null);
  const [editing, setEditing] = useState<Document | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [manualNumber, setManualNumber] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const sorted = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = documents.filter(
      d =>
        !query ||
        d.title.toLowerCase().includes(query) ||
        d.file_name.toLowerCase().includes(query) ||
        (d.description?.toLowerCase().includes(query) ?? false)
    );
    const factor = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = (a as unknown as Record<string, unknown>)[sortBy];
      const bv = (b as unknown as Record<string, unknown>)[sortBy];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * factor;
      return String(av).localeCompare(String(bv), 'fa') * factor;
    });
  }, [documents, search, sortBy, sortDir]);

  const handleSort = (key: DocumentsSortBy) => {
    if (sortBy === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(key);
      setSortDir('asc');
    }
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size === 0 || file.size > constants.MAX_DOCUMENT_BYTES) {
      setUploadError('حجم فایل باید بین ۰ و ۵ مگابایت باشد.');
      return;
    }
    if (!constants.ACCEPTED_MIME_TYPES.includes(file.type)) {
      setUploadError('نوع فایل مجاز نیست (PDF، تصویر یا متن).');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      setUploadError('');
      try {
        await create({
          title: file.name.replace(/\.[^.]+$/, '') || file.name,
          description: null,
          file_name: file.name,
          mime_type: file.type,
          size_bytes: file.size,
          data_url: dataUrl,
          number: manualNumber.trim() || undefined,
        });
      } catch (e) {
        setUploadError(e instanceof Error ? e.message : 'افزودن مدارک ناموفق بود.');
      } finally {
      }
    };
    reader.onerror = () => setUploadError('خواندن فایل ناموفق بود.');
    reader.readAsDataURL(file);
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove(deleting.id);
      setDeleting(null);
    } catch {
      setDeleting(null);
    }
  };

  const handleSaveEdit = async (input: UpdateDocumentInput) => {
    await update(input);
    setEditing(null);
  };

  return (
    <div
      className="min-h-screen"
      dir="rtl"
      lang="fa"
      style={{
        color: constants.TEXT,
        minHeight: '100vh',
        fontFamily: "'Vazirmatn Variable', Vazirmatn, system-ui, sans-serif",
      }}
    >
      <CommonPageShell>
        <PageHeader
          title="مدارک"
          subtitle="فهرست مدارک آپلودشدة (PDF، تصویر یا متن)"
          ctaLabel="افزودن مدارک"
          onAdd={() => fileInputRef.current?.click()}
          secondaryActions={[
            <input
              key="manual-number"
              type="text"
              value={manualNumber}
              onChange={e => setManualNumber(e.target.value)}
              placeholder="شماره دستی (اختیاری)"
              style={{
                ...inputStyle,
                width: '200px',
                height: '40px',
              }}
            />,
          ]}
        />

        <TableCard
          toolbar={
            <div
              style={{
                background: '#282828',
                borderBottom: '1px solid #363636',
                padding: '0 16px',
                height: '56px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div className="flex flex-wrap items-center gap-2" dir="ltr" style={{ minWidth: 0 }}>
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="جست‌وجو در عنوان، نام فایل یا توضیح…"
                  dir="auto"
                  className="w-64 h-9"
                  aria-label="جستجو"
                  style={{
                    ...inputStyle,
                    width: '200px',
                    padding: '0 8px 0 30px',
                  }}
                />
                {search && (
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      setSearch('');
                    }}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      background: 'transparent',
                      border: 'none',
                      color: '#9A9A9A',
                      cursor: 'pointer',
                      fontSize: '14px',
                      lineHeight: '1',
                      padding: 0,
                    }}
                    aria-label="پاک‌سازی جستجو"
                  >
                    ×
                  </button>
                )}
                <span
                  style={{
                    color: '#9A9A9A',
                    fontSize: '12px',
                    background: '#1E1E1E',
                    border: '1px solid #3A3A3A',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    whiteSpace: 'nowrap',
                    marginLeft: 'auto',
                  }}
                >
                  {sorted.length} مدارک
                </span>
              </div>
              {uploadError ? (
                <span style={{ color: '#F87171', fontSize: '12px' }}>{uploadError}</span>
              ) : null}
            </div>
          }
        >
          {loading ? (
            <LoadingSkeleton variant="rows" rows={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadAll} />
          ) : sorted.length === 0 ? (
            <EmptyState
              title="مدارکی وجود ندارد"
              description="برای افزودن یک مدارک، روی افزودن مدارک کلیک کنید."
            />
          ) : (
            <DocumentsDataTable
              rows={sorted}
              sortBy={sortBy}
              sortDir={sortDir}
              onSort={handleSort}
              onEdit={document => setEditing(document)}
              onDelete={document => setDeleting(document)}
            />
          )}
        </TableCard>

        <input
          ref={fileInputRef}
          type="file"
          accept={constants.ACCEPTED_MIME_TYPES.join(',')}
          className="hidden"
          onChange={handleFile}
        />

        <DocumentsEditDialog
          document={editing}
          onClose={() => setEditing(null)}
          onSave={handleSaveEdit}
        />

        <ConfirmDialog
          open={deleting !== null}
          title="حذف این مدارک؟"
          description={
            deleting ? `«${deleting.title}» حذف خواهد شد. این عمل قابل بازگشت نیست.` : undefined
          }
          confirmLabel="حذف"
          destructive
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleting(null)}
        />
      </CommonPageShell>
    </div>
  );
}
