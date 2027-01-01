import { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { SearchIcon, ChevronRightIcon, KeyboardIcon } from 'lucide-react';

import type { CommandPaletteItem } from './CommandPalette';

function CommandPaletteItemComponent(
  {
    item,
    highlighted,
    onSelect,
  }: {
    item: CommandPaletteItem;
    highlighted: boolean;
    onSelect: () => void;
  },
  ref: React.Ref<HTMLButtonElement>
) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onSelect}
      disabled={item.disabled}
      className={cn(
        'flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400',
        highlighted
          ? 'bg-selected-bg text-text-primary'
          : 'hover:bg-surface-hover text-text-primary',
        item.disabled && 'opacity-50 pointer-events-none'
      )}
      role="option"
      aria-selected={highlighted}
      aria-disabled={item.disabled}
    >
      {item.icon && (
        <span className="shrink-0 text-text-muted" aria-hidden="true">
          {item.icon}
        </span>
      )}
      <div className="flex-1 min-w-0 text-start">
        <span className="font-medium truncate block">{item.label}</span>
        {item.description && (
          <span className="text-sm truncate block" style={{ color: 'var(--color-text-muted)' }}>
            {item.description}
          </span>
        )}
      </div>
      {item.shortcut && (
        <kbd
          className="px-2 py-0.5 text-xs font-mono rounded text-text-muted bg-surface-hover"
          aria-hidden="true"
        >
          {item.shortcut}
        </kbd>
      )}
      <ChevronRightIcon className="size-4 text-text-muted shrink-0" aria-hidden="true" />
    </button>
  );
}

export const ForwardedCommandPaletteItemComponent = forwardRef(CommandPaletteItemComponent);
ForwardedCommandPaletteItemComponent.displayName = 'CommandPaletteItemComponent';

export function SectionHeader({ title }: { title: string }) {
  return (
    <div
      className="px-4 py-2 text-xs font-semibold uppercase tracking-wider"
      style={{ color: 'var(--color-text-muted)' }}
    >
      {title}
    </div>
  );
}

export function EmptyState({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <SearchIcon
        className="size-12 mb-4"
        style={{ color: 'var(--color-text-muted)' }}
        aria-hidden="true"
      />
      <p className="text-text-secondary">هیچ نتیجه‌ای برای «{query}» یافت نشد</p>
      <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
        عبارت جستجو را تغییر دهید یا از میان دسته‌ها انتخاب کنید
      </p>
    </div>
  );
}

export function ShortcutHint() {
  return (
    <div
      className="flex items-center justify-center gap-2 px-4 py-3 border-t"
      style={{ borderColor: 'var(--color-border)' }}
    >
      <KeyboardIcon
        className="size-4"
        style={{ color: 'var(--color-text-muted)' }}
        aria-hidden="true"
      />
      <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
        <kbd className="px-1.5 py-0.5 bg-surface-hover rounded">⌘</kbd>+
        <kbd className="px-1.5 py-0.5 bg-surface-hover rounded">K</kbd> برای باز کردن/بستن ·{' '}
        <kbd className="px-1.5 py-0.5 bg-surface-hover rounded">↑</kbd>
        <kbd className="px-1.5 py-0.5 bg-surface-hover rounded">↓</kbd> ناوبری ·{' '}
        <kbd className="px-1.5 py-0.5 bg-surface-hover rounded">Enter</kbd> انتخاب ·{' '}
        <kbd className="px-1.5 py-0.5 bg-surface-hover rounded">Esc</kbd> بستن
      </span>
    </div>
  );
}
