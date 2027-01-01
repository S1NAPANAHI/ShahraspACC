import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { SearchIcon, XIcon } from 'lucide-react';

import {
  ForwardedCommandPaletteItemComponent,
  SectionHeader,
  EmptyState,
  ShortcutHint,
} from './CommandPaletteComponents';

export interface CommandPaletteItem {
  key: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  shortcut?: string;
  section?: string;
  onSelect: () => void;
  keywords?: string[];
  disabled?: boolean;
}

const SECTIONS = [
  { key: 'navigation', label: 'ناوبری' },
  { key: 'actions', label: 'اقدامات' },
  { key: 'reports', label: 'گزارش‌ها' },
  { key: 'data', label: 'داده‌ها' },
  { key: 'settings', label: 'تنظیمات' },
  { key: 'help', label: 'راهنما' },
] as const;

interface CommandPaletteProps {
  items: CommandPaletteItem[];
  open: boolean;
  onClose: () => void;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  title?: string;
}

export function CommandPalette({
  items,
  open,
  onClose,
  onOpenChange,
  placeholder = 'دستور یا جستجو...',
  title = 'دستورهای سریع',
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [searchRef, setSearchRef] = useState<HTMLInputElement | null>(null);
  const itemsRef = useRef<HTMLButtonElement[]>([]);

  // Filter items based on query
  const filteredItems = useMemo(() => {
    if (!query.trim()) {
      return items;
    }
    const q = query.toLowerCase();
    return items.filter(
      item =>
        item.label.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.keywords?.some((k: string) => k.toLowerCase().includes(q)) ||
        item.shortcut?.toLowerCase().includes(q)
    );
  }, [items, query]);

  // Group items by section
  const groupedItems = useMemo(() => {
    const groups: Record<string, CommandPaletteItem[]> = {};
    filteredItems.forEach(item => {
      const section = item.section || 'actions';
      if (!groups[section]) groups[section] = [];
      groups[section].push(item);
    });
    return groups;
  }, [filteredItems]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const totalItems = filteredItems.length;
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setHighlightedIndex(prev => (prev + 1) % totalItems);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHighlightedIndex(prev => (prev - 1 + totalItems) % totalItems);
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredItems[highlightedIndex] && !filteredItems[highlightedIndex].disabled) {
            filteredItems[highlightedIndex].onSelect();
            onClose();
          }
          break;
        case 'Escape':
          onClose();
          break;
      }
    },
    [filteredItems, highlightedIndex, onClose]
  );

  // Focus search input on open
  useEffect(() => {
    if (open && searchRef) {
      searchRef.focus();
      setHighlightedIndex(0);
      setQuery('');
    }
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (itemsRef.current[highlightedIndex]) {
      itemsRef.current[highlightedIndex].scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex]);

  if (!open) return null;

  const portalContent = (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(0, 0, 0, 0.4)' }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Palette */}
      <div
        className="relative w-full max-w-2xl animate-in fade-in zoom-in-95 duration-150"
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border-strong)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-4)',
        }}
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 border-b p-4"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <SearchIcon
            className="size-5 shrink-0"
            style={{ color: 'var(--color-text-muted)' }}
            aria-hidden="true"
          />
          <input
            ref={setSearchRef}
            type="search"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setHighlightedIndex(0);
            }}
            placeholder={placeholder}
            className="flex-1 bg-transparent text-lg text-text-primary placeholder:text-text-muted focus:outline-none"
            style={{ color: 'var(--color-text-primary)' }}
            autoFocus
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setHighlightedIndex(0);
                searchRef?.focus();
              }}
              className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-surface-hover transition-colors"
              aria-label="پاک کردن جستجو"
            >
              <XIcon className="size-5" aria-hidden="true" />
            </button>
          )}
          <kbd
            className="px-2 py-1 text-xs font-mono rounded shrink-0"
            style={{ color: 'var(--color-text-muted)', background: 'var(--color-surface-alt)' }}
          >
            ⌘K
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto">
          {query.trim() && filteredItems.length === 0 ? (
            <EmptyState query={query} />
          ) : (
            <>
              {SECTIONS.map(section => {
                const sectionItems = groupedItems[section.key];
                if (!sectionItems || sectionItems.length === 0) return null;
                return (
                  <div key={section.key}>
                    <SectionHeader title={section.label} />
                    {sectionItems.map(item => {
                      const globalIndex = filteredItems.indexOf(item);
                      return (
                        <ForwardedCommandPaletteItemComponent
                          key={item.key}
                          item={item}
                          highlighted={globalIndex === highlightedIndex}
                          onSelect={() => {
                            if (!item.disabled) {
                              item.onSelect();
                              onClose();
                            }
                          }}
                          ref={(el: HTMLButtonElement | null) => {
                            if (el) {
                              itemsRef.current[globalIndex] = el;
                            }
                          }}
                        />
                      );
                    })}
                  </div>
                );
              })}
              {Object.keys(groupedItems).length === 0 && !query.trim() && (
                <div className="py-8 px-4 text-center">
                  <p className="text-text-secondary">جستجو کنید یا از میان دسته‌ها انتخاب کنید</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Shortcut hint */}
        <ShortcutHint />
      </div>
    </div>
  );

  return createPortal(portalContent, document.body);
}
