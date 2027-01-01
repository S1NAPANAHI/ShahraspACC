import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import constants, { ACCEPTED_MIME_TYPES, MAX_DOCUMENT_BYTES } from './documentsConstants';
import type { Document, UpdateDocumentInput } from '@/types/document';

interface SelectedFile {
  file_name: string;
  mime_type: string;
  size_bytes: number;
  data_url: string;
}

interface DocumentsEditDialogProps {
  document: Document | null;
  onClose: () => void;
  onSave: (input: UpdateDocumentInput) => Promise<void>;
}

export default function DocumentsEditDialog({
  document,
  onClose,
  onSave,
}: DocumentsEditDialogProps) {
  const [title, setTitle] = useState(document?.title ?? '');
  const [description, setDescription] = useState(document?.description ?? '');
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [fileBlocked, setFileBlocked] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!document) return;
    setTitle(document.title);
    setDescription(document.description ?? '');
    setSelectedFile(null);
    setFileBlocked(false);
    setError('');
  }, [document]);

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size === 0 || file.size > MAX_DOCUMENT_BYTES) {
      setFileBlocked(true);
      setError('حجم فایل باید بین ۰ و ۵ مگابایت باشد.');
      return;
    }
    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setFileBlocked(true);
      setError('نوع فایل مجاز نیست (PDF، تصویر یا متن).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSelectedFile({
        file_name: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        data_url: String(reader.result),
      });
      setFileBlocked(false);
      setError('');
    };
    reader.onerror = () => setError('خواندن فایل ناموفق بود.');
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!document) return;
    if (fileBlocked) return;
    setError('');
    if (!title.trim()) {
      setError('عنوان الزامی است.');
      return;
    }
    setSaving(true);
    try {
      const input: UpdateDocumentInput = {
        id: document.id,
        title,
        description,
      };
      if (selectedFile) {
        input.file_name = selectedFile.file_name;
        input.mime_type = selectedFile.mime_type;
        input.size_bytes = selectedFile.size_bytes;
        input.data_url = selectedFile.data_url;
      }
      await onSave(input);
    } catch (err) {
      setError(String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={!!document}
      onOpenChange={value => {
        if (!value) onClose();
      }}
    >
      <DialogTrigger
        render={<button type="button" className="hidden" tabIndex={-1} aria-hidden="true" />}
      />
      {document ? (
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>ویرایش مدارک</DialogTitle>
            <DialogDescription>
              عنوان، توضیحات یا فایل مدارک را تغییر دهید. برای حفظ فایل، فایلی انتخاب نکنید.
            </DialogDescription>
          </DialogHeader>
          <DialogPanel>
            <form id="document-edit-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="document-edit-title">عنوان *</Label>
                <Input
                  id="document-edit-title"
                  value={title}
                  onChange={event => setTitle(event.target.value)}
                  placeholder="عنوان مدارک"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="document-edit-description">توضیحات</Label>
                <textarea
                  id="document-edit-description"
                  value={description}
                  onChange={event => setDescription(event.target.value)}
                  rows={3}
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
                  placeholder="توضیحات اختیاری"
                />
                <p className="text-xs text-muted-foreground">
                  برای پاک کردن توضیحات، آن را خالی کنید.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Label>فایل</Label>
                <div className="flex flex-wrap items-center gap-2 rounded-md border border-border p-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium" dir="ltr">
                      {document.file_name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {constants.mimeLabel(document.mime_type)} ·{' '}
                      {constants.formatSize(document.size_bytes)}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={saving}
                  >
                    تغییر فایل
                  </Button>
                  {selectedFile ? (
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={saving}
                      onClick={() => {
                        setSelectedFile(null);
                        setFileBlocked(false);
                        setError('');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                    >
                      انصراف از فایل
                    </Button>
                  ) : null}
                </div>
                {selectedFile ? (
                  <div className="rounded-md bg-muted/50 p-3 text-xs">
                    <div className="font-medium" dir="ltr">
                      {selectedFile.file_name}
                    </div>
                    <div>
                      {constants.mimeLabel(selectedFile.mime_type)} ·{' '}
                      {constants.formatSize(selectedFile.size_bytes)}
                    </div>
                  </div>
                ) : null}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_MIME_TYPES.join(',')}
                  aria-label="انتخاب فایل"
                  className="hidden"
                  onChange={handleFileSelected}
                  disabled={saving}
                />
              </div>
              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
            </form>
          </DialogPanel>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              انصراف
            </Button>
            <Button type="submit" form="document-edit-form" disabled={saving}>
              {saving ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
            </Button>
          </DialogFooter>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}
