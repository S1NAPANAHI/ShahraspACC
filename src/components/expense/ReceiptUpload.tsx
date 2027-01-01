import { useState, useCallback, type ChangeEvent } from 'react';
import { useExpenseStore } from '@/stores/expenseStore';

export interface ReceiptUploadProps {
  expenseId: string;
  disabled?: boolean;
  onAttached?: (result: { url: string; file_name: string }) => void;
}

export default function ReceiptUpload({
  expenseId,
  disabled = false,
  onAttached,
}: ReceiptUploadProps) {
  const { attachReceipt, loading, error } = useExpenseStore();
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploadError(null);
      setFileName(file.name);

      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = reader.result as string;
        try {
          const result = await attachReceipt(expenseId, file.name, file.type, dataUrl);
          setFileName(result.file_name);
          onAttached?.(result);
        } catch (err) {
          setUploadError(String(err));
        }
      };
      reader.onerror = () => {
        setUploadError('خطا در خواندن فایل');
      };
      reader.readAsDataURL(file);
    },
    [expenseId, attachReceipt, onAttached]
  );

  const clear = () => {
    setFileName(null);
    setUploadError(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={`receipt-upload-${expenseId}`}
        className="text-sm"
        style={{ color: 'var(--color-ink)' }}
      >
        رسید / فایل ضمیمه
      </label>
      <input
        id={`receipt-upload-${expenseId}`}
        type="file"
        disabled={disabled}
        accept=".pdf,.png,.jpg,.jpeg"
        onChange={handleChange}
        className="px-3 py-2 text-sm"
        style={{
          borderRadius: 'var(--radius-md)',
          border: `1px solid ${uploadError ? 'var(--color-error)' : 'var(--color-border)'}`,
          background: 'var(--color-surface)',
          color: 'var(--color-ink)',
        }}
      />
      {fileName && (
        <div className="flex items-center gap-2">
          <span className="text-sm" style={{ color: 'var(--color-ink-soft)' }}>
            {fileName}
          </span>
          <button
            type="button"
            onClick={clear}
            disabled={disabled}
            className="text-xs underline"
            style={{ color: 'var(--color-muted)' }}
          >
            پاک‌سازی
          </button>
        </div>
      )}
      {loading && (
        <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
          در حال بارگذاری…
        </span>
      )}
      {uploadError && (
        <span id="receipt-error" className="text-xs" style={{ color: 'var(--color-error)' }}>
          {uploadError}
        </span>
      )}
      {error && (
        <span id="receipt-store-error" className="text-xs" style={{ color: 'var(--color-error)' }}>
          {error}
        </span>
      )}
    </div>
  );
}
