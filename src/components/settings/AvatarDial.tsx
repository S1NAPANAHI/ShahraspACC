import { useCallback, useEffect, useRef, useState } from 'react';
import { Pencil, Plus, RotateCcw, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const DEFAULT_AVATARS = [...Array(27)].map(
  (_, i) => `https://cdn.jsdelivr.net/gh/alohe/avatars/png/vibrent_${i + 1}.png`
);

const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

interface AvatarDialProps {
  src: string | undefined;
  avatars?: string[];
  onSelect: (url: string) => void;
  onRevert: () => void;
}

export default function AvatarDial({
  src,
  avatars = DEFAULT_AVATARS,
  onSelect,
  onRevert,
}: AvatarDialProps) {
  const [expanded, setExpanded] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [entering, setEntering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = null;
      }
    };
  }, []);

  // Anchor the browse selection to the current avatar whenever the dial opens,
  // and move keyboard focus into the container so arrow keys work immediately.
  // Also trigger the entrance animation for the side avatars.
  useEffect(() => {
    if (!expanded) {
      setEntering(false);
      return;
    }
    const idx = avatars.indexOf(src ?? '');
    setSelectedIndex(idx >= 0 ? idx : 0);
    setCustomUrl(idx >= 0 ? null : (src ?? null));
    setError(null);
    setEntering(true);
    const raf = requestAnimationFrame(() => setEntering(false));
    containerRef.current?.focus();
    return () => cancelAnimationFrame(raf);
  }, [expanded, src, avatars]);

  const isCustom = customUrl !== null;
  const centerUrl = isCustom ? customUrl! : (avatars[selectedIndex] ?? '');
  const prevIndex = (selectedIndex - 1 + avatars.length) % avatars.length;
  const nextIndex = (selectedIndex + 1) % avatars.length;
  const prevUrl = avatars[prevIndex] ?? '';
  const nextUrl = avatars[nextIndex] ?? '';
  const displayUrl = expanded ? centerUrl : (src ?? '');

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedIndex(i => (i - 1 + avatars.length) % avatars.length);
        setCustomUrl(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedIndex(i => (i + 1) % avatars.length);
        setCustomUrl(null);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setSelectedIndex(0);
        setCustomUrl(null);
      } else if (e.key === 'End') {
        e.preventDefault();
        setSelectedIndex(avatars.length - 1);
        setCustomUrl(null);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setExpanded(false);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(centerUrl);
        setExpanded(false);
      }
    },
    [avatars, onSelect, centerUrl]
  );

  const confirm = useCallback(() => {
    onSelect(centerUrl);
    setExpanded(false);
  }, [onSelect, centerUrl]);

  const handleUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      setError(null);
      if (!file.type.startsWith('image/')) {
        setError('لطفاً یک فایل تصویری انتخاب کنید.');
        return;
      }
      if (file.size > MAX_AVATAR_SIZE) {
        setError('فایل انتخابی بیش از ۵ مگابایت است. لطفاً یک فایل کوچک‌تر انتخاب کنید.');
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      previewRef.current = objectUrl;

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setCustomUrl(dataUrl);
        setSelectedIndex(0);
        onSelect(dataUrl);
        URL.revokeObjectURL(objectUrl);
        previewRef.current = null;
      };
      reader.onerror = () => {
        setError('خواندن تصویر با خطا مواجه شد.');
        URL.revokeObjectURL(objectUrl);
        previewRef.current = null;
      };
      reader.readAsDataURL(file);
    },
    [onSelect]
  );

  const handleRevert = useCallback(() => {
    onRevert();
    setExpanded(false);
  }, [onRevert]);

  const renderAvatar = useCallback(
    (url: string | undefined, size: 'center' | 'side' = 'center') => {
      const isCenter = size === 'center';
      if (url) {
        return (
          <img
            src={url}
            alt=""
            className={cn(
              'rounded-full object-cover shrink-0 border border-white/10',
              isCenter ? 'h-24 w-24' : 'h-16 w-16'
            )}
            style={{ backgroundColor: 'var(--color-surface)' }}
          />
        );
      }
      return (
        <User
          className={cn('shrink-0', isCenter ? 'h-24 w-24' : 'h-16 w-16')}
          style={{ color: 'var(--color-text-secondary)' }}
          aria-hidden="true"
        />
      );
    },
    []
  );

  const iconButton = (children: React.ReactNode, onClick: () => void, ariaLabel: string) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="flex items-center justify-center w-6 h-6 shrink-0 rounded-full border border-white/10 bg-surface text-xs hover:bg-surface/80 transition-colors focus:outline-none focus:ring-0"
    >
      {children}
    </button>
  );

  const sideClasses = (extra: string) =>
    cn(
      'absolute top-1/2 -translate-y-1/2 transition-all duration-300 ease-out',
      entering ? 'opacity-0 scale-50' : 'opacity-100 scale-100',
      extra
    );

  return (
    <div
      ref={containerRef}
      dir="ltr"
      className="flex flex-col items-center outline-none focus:outline-none focus:ring-0"
      role={expanded ? 'region' : undefined}
      aria-label={expanded ? 'دایره انتخاب آواتار' : undefined}
      tabIndex={expanded ? 0 : undefined}
      onKeyDown={expanded ? handleKeyDown : undefined}
    >
      <div className="relative flex items-center justify-center">
        {expanded && prevUrl && (
          <div className={sideClasses('-left-24')} aria-hidden={!expanded}>
            {renderAvatar(prevUrl, 'side')}
          </div>
        )}
        <div className="relative z-10" onClick={expanded ? confirm : undefined}>
          {renderAvatar(displayUrl)}
        </div>
        {expanded && nextUrl && (
          <div className={sideClasses('-right-24')} aria-hidden={!expanded}>
            {renderAvatar(nextUrl, 'side')}
          </div>
        )}
      </div>

      {expanded ? (
        <div className="mt-4 flex items-center gap-3">
          {iconButton(
            <Plus className="size-3" aria-hidden="true" />,
            () => uploadRef.current?.click(),
            'آپلود تصویر شخصی'
          )}
          {iconButton(
            <RotateCcw className="size-3" aria-hidden="true" />,
            handleRevert,
            'بازگرداندن'
          )}
          {error && (
            <p role="alert" className="ml-1 text-[11px]" style={{ color: 'var(--color-error)' }}>
              {error}
            </p>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-label="تغییر آواتار"
          className="mt-2 flex items-center justify-center w-6 h-6 shrink-0 rounded-full border border-white/10 bg-surface text-xs hover:bg-surface/80 transition-colors focus:outline-none focus:ring-0"
        >
          <Pencil className="size-3" aria-hidden="true" />
        </button>
      )}

      <input
        ref={uploadRef}
        id="avatar-upload"
        type="file"
        accept="image/*"
        onChange={handleUpload}
        className="sr-only"
      />
    </div>
  );
}
