/**
 * Avatar picker: CDN thumbnail grid plus local image upload with instant
 * preview, size/type validation, and revert. `onSelect` receives the chosen
 * URL (CDN or local object URL); persistence is the caller's responsibility.
 */
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

const AVATAR_COUNT = 27;
const AVATAR_BASE = 'https://cdn.jsdelivr.net/gh/alohe/avatars/png/vibrent_';
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

interface AvatarSelectorProps {
  /** Current avatar URL (selected state). */
  src?: string;
  /** Callback fired when the user picks an avatar. */
  onSelect: (avatarUrl: string) => void;
  /** Avatar display size in px (square). Default 40. */
  size?: number;
  /** Tailwind grid column class for the avatar grid. Default grid-cols-7. */
  gridCols?: string;
}

export default function AvatarSelector({
  src,
  onSelect,
  size = 40,
  gridCols = 'grid-cols-7',
}: AvatarSelectorProps) {
  const [pendingUrl, setPendingUrl] = useState<string | null>(null);
  const [previousUrl, setPreviousUrl] = useState<string | null>(src ?? null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'previewing' | 'uploaded'>('idle');
  const [error, setError] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const displayUrl = pendingUrl ?? src ?? null;
  const isPreview = pendingUrl !== null;

  const handleSelectAvatar = useCallback(
    (url: string) => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
      setPendingUrl(null);
      setFileName(null);
      setPreviousUrl(url);
      setStatus('idle');
      setError(null);
      onSelect(url);
    },
    [onSelect]
  );

  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      if (file.size > MAX_AVATAR_SIZE) {
        setError('فایل انتخابی بیش از ۵ مگابایت است. لطفاً یک فایل کوچک‌تر انتخاب کنید.');
        return;
      }

      if (!file.type.startsWith('image/')) {
        setError('لطفاً یک فایل تصویری انتخاب کنید.');
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      previewUrlRef.current = objectUrl;
      setPreviousUrl(src ?? null);
      setPendingUrl(objectUrl);
      setFileName(file.name);
      setError(null);
      setStatus('previewing');
      onSelect(objectUrl);
      setStatus('uploaded');
    },
    [onSelect, src]
  );

  const handleRevert = useCallback(() => {
    if (!previousUrl) return;
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPendingUrl(null);
    setFileName(null);
    setStatus('idle');
    setError(null);
    onSelect(previousUrl);
  }, [onSelect, previousUrl]);

  const preview = isPreview && pendingUrl ? { url: pendingUrl, fileName } : null;

  return (
    <section dir="rtl" className="w-full">
      <div className="mb-3 text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
        انتخاب آواتار
      </div>

      {preview && (
        <div className="mb-3 flex items-center gap-3 rounded-lg border border-border bg-surface p-2">
          <img
            src={preview.url}
            alt="پیش‌نمایش آواتار انتخاب‌شده"
            className="shrink-0 rounded-full object-cover"
            style={{ width: size * 2, height: size * 2 }}
          />
          <div className="min-w-0 flex-1">
            <p
              className="truncate text-xs font-medium"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {preview.fileName ?? 'آواتار انتخاب‌شده'}
            </p>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {status === 'previewing' ? 'در حال پیش‌نمایش...' : 'آپلود شد'}
            </p>
          </div>
          {previousUrl && (
            <button
              type="button"
              onClick={handleRevert}
              aria-label="بازگرداندن آواتار قبلی"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-border-strong hover:bg-surface-alt"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              بازگرداندن
            </button>
          )}
        </div>
      )}

      <div className={`grid ${gridCols} gap-2`}>
        {[...Array(AVATAR_COUNT)].map((_, i) => {
          const n = i + 1;
          const url = `${AVATAR_BASE}${n}.png`;
          const isSelected = !isPreview && displayUrl === url;
          return (
            <button
              key={n}
              type="button"
              onClick={() => handleSelectAvatar(url)}
              aria-pressed={isSelected}
              aria-label={`آواتار ${n}`}
              className={cn(
                'flex items-center justify-center rounded-lg border p-1 transition-colors duration-150 aspect-square',
                isSelected
                  ? 'ring-2 ring-primary-300 border-primary-300 bg-primary/10'
                  : 'border-border hover:border-border-strong hover:bg-surface-alt'
              )}
              style={{
                backgroundColor: 'var(--color-surface)',
                width: size,
                height: size,
              }}
            >
              <img
                src={url}
                alt=""
                className="rounded-md block max-w-full max-h-full"
                style={{ width: size, height: size, objectFit: 'contain' }}
                onError={e => {
                  const target = e.target as HTMLImageElement | null;
                  if (target) target.style.display = 'none';
                }}
                loading="lazy"
              />
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-border-strong hover:bg-surface-alt focus-within:ring-2 focus-within:ring-primary-300">
          <Upload className="size-3.5" aria-hidden="true" />
          آپلود تصویر
          <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs" style={{ color: 'var(--color-error)' }}>
          {error}
        </p>
      )}
    </section>
  );
}
