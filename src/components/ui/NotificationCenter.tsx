import { type ReactNode, useState, useEffect, forwardRef } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import {
  BellIcon,
  XIcon,
  ChevronLeftIcon,
  CheckIcon,
  AlertTriangleIcon,
  ClockIcon,
  BookOpenIcon,
  DownloadIcon,
} from 'lucide-react';
import { formatJalali } from '@/components/ui/jalali';

export interface Notification {
  id: string;
  type: 'overdue' | 'due-soon' | 'draft' | 'backup' | 'info' | 'success' | 'warning' | 'error';
  title: string;
  message?: string;
  timestamp: Date;
  read?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
  dismissible?: boolean;
}

interface NotificationCenterProps {
  notifications: Notification[];
  open: boolean;
  onClose: () => void;
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  onDismiss?: (id: string) => void;
  maxVisible?: number;
  title?: string;
}

const AMBER = '#E0A030';
const DIVIDER = '#2E2E2E';
const TEXT = '#ECECF1';
const MUTED = '#9A9A9A';
const SECONDARY = '#A6ABB6';
const ITEM_HOVER = '#3A3A3A';

const TYPE_ICONS: Record<Notification['type'], ReactNode> = {
  overdue: (
    <AlertTriangleIcon
      className="size-5"
      style={{ color: 'var(--color-danger-500)' }}
      aria-hidden="true"
    />
  ),
  'due-soon': (
    <ClockIcon
      className="size-5"
      style={{ color: 'var(--color-warning-500)' }}
      aria-hidden="true"
    />
  ),
  draft: (
    <BookOpenIcon
      className="size-5"
      style={{ color: 'var(--color-primary-500)' }}
      aria-hidden="true"
    />
  ),
  backup: (
    <DownloadIcon
      className="size-5"
      style={{ color: 'var(--color-teal-500)' }}
      aria-hidden="true"
    />
  ),
  info: (
    <AlertTriangleIcon
      className="size-5"
      style={{ color: 'var(--color-info-500)' }}
      aria-hidden="true"
    />
  ),
  success: (
    <CheckIcon
      className="size-5"
      style={{ color: 'var(--color-success-500)' }}
      aria-hidden="true"
    />
  ),
  warning: (
    <AlertTriangleIcon
      className="size-5"
      style={{ color: 'var(--color-warning-500)' }}
      aria-hidden="true"
    />
  ),
  error: (
    <AlertTriangleIcon
      className="size-5"
      style={{ color: 'var(--color-danger-500)' }}
      aria-hidden="true"
    />
  ),
};

const TYPE_LABELS: Record<Notification['type'], string> = {
  overdue: 'سررسید گذشته',
  'due-soon': 'به‌زودی سررسید',
  draft: 'پیش‌نویس',
  backup: 'پشتیبان‌گیری',
  info: 'اطلاعات',
  success: 'موفقیت',
  warning: 'هشدار',
  error: 'خطا',
};

function NotificationItem(
  {
    notification,
    onMarkRead,
    onDismiss,
    borderBottom = true,
  }: {
    notification: Notification;
    onMarkRead?: (id: string) => void;
    onDismiss?: (id: string) => void;
    borderBottom?: boolean;
  },
  ref: React.Ref<HTMLButtonElement>
) {
  const handleClick = () => {
    if (!notification.read && onMarkRead) {
      onMarkRead(notification.id);
    }
    if (notification.action) {
      notification.action.onClick();
    }
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDismiss?.(notification.id);
  };

  const timeAgo = getTimeAgo(notification.timestamp);

  return (
    <button
      ref={ref}
      type="button"
      onClick={handleClick}
      className={cn(
        'flex items-start gap-3 w-full px-4 py-3 text-start transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400',
        `hover:bg-[${ITEM_HOVER}]/30`,
        borderBottom ? 'border-b border-[#2E2E2E]' : ''
      )}
      role="menuitem"
      aria-label={`${TYPE_LABELS[notification.type]}: ${notification.title}`}
    >
      <div className="shrink-0 mt-0.5" aria-hidden="true">
        {TYPE_ICONS[notification.type]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <span className="font-medium truncate block" style={{ color: TEXT }}>
            {notification.title}
          </span>
          <span className="text-xs shrink-0" style={{ color: MUTED }}>
            {timeAgo}
          </span>
        </div>
        {notification.message && (
          <p className="mt-1 text-sm truncate" style={{ color: SECONDARY }}>
            {notification.message}
          </p>
        )}
        {notification.action && (
          <span
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium"
            style={{ color: AMBER }}
          >
            {notification.action.label}
            <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
          </span>
        )}
      </div>
      {notification.dismissible !== false && onDismiss && (
        <button
          type="button"
          onClick={handleDismiss}
          className="p-1 rounded shrink-0 transition-colors text-[#9A9A9A] hover:text-[#ECECF1] hover:bg-[#3A3A3A]/30"
          aria-label="بستن اعلان"
        >
          <XIcon className="size-4" aria-hidden="true" />
        </button>
      )}
    </button>
  );
}

const ForwardedNotificationItem = forwardRef(NotificationItem);
ForwardedNotificationItem.displayName = 'NotificationItem';

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'همین الان';
  if (diffMins < 60) return `${diffMins} دقیقه پیش`;
  if (diffHours < 24) return `${diffHours} ساعت پیش`;
  if (diffDays < 7) return `${diffDays} روز پیش`;
  return formatJalali(date);
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <BellIcon
        className="size-12 mb-4"
        style={{ color: MUTED, opacity: 0.5 }}
        aria-hidden="true"
      />
      <p className="text-sm" style={{ color: SECONDARY }}>
        هیچ اعلانی وجود ندارد
      </p>
      <p className="text-sm mt-1" style={{ color: MUTED }}>
        وقتی اتفاقی بیفتد، اینجا نمایش داده می‌شود
      </p>
    </div>
  );
}

export function NotificationCenter({
  notifications,
  open,
  onClose,
  onMarkRead,
  onMarkAllRead: _onMarkAllRead,
  onDismiss,
  maxVisible = 10,
  title = 'اعلانات',
}: NotificationCenterProps) {
  const [searchRef, setSearchRef] = useState<HTMLButtonElement | null>(null);
  const unreadCount = notifications.filter(n => !n.read).length;
  const displayNotifications = notifications.slice(0, maxVisible);

  // Focus first item on open
  useEffect(() => {
    if (open && searchRef) {
      searchRef.focus();
    }
  }, [open]);

  if (!open) return null;

  const panelTop = `calc(var(--topbar-height) + 0.5rem)`; // below header bar + mt-2

  const portalContent = (
    <div
      className="fixed inset-0 z-50"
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

      {/* Panel: anchored left-6 (24px breathing room), expands rightwards, below header */}
      <div
        className="absolute left-6 z-50 w-[340px] max-w-[calc(100vw-32px)] flex flex-col bg-[#222222] border border-[#3A3A3A] rounded-xl shadow-2xl"
        style={{ top: panelTop, opacity: 1 }}
      >
        {/* Header: close X on the left, title + amber badge */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-[#363636]" dir="ltr">
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded shrink-0 transition-colors"
            style={{ color: MUTED }}
            aria-label="بستن اعلانات"
          >
            <XIcon className="size-5" aria-hidden="true" />
          </button>
          <h3 className="text-base font-semibold" style={{ color: TEXT }}>
            {title}
          </h3>
          {unreadCount > 0 && (
            <span
              className="px-2 py-0.5 text-xs font-semibold rounded-full shrink-0"
              style={{ background: AMBER, color: '#201409' }}
            >
              {unreadCount}
            </span>
          )}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto" role="menu" aria-label="لیست اعلانات">
          {displayNotifications.length === 0 ? (
            <EmptyState />
          ) : (
            displayNotifications.map((notification, index) => (
              <ForwardedNotificationItem
                key={notification.id}
                notification={notification}
                onMarkRead={onMarkRead}
                onDismiss={onDismiss}
                borderBottom={index < displayNotifications.length - 1}
                ref={index === 0 ? setSearchRef : undefined}
              />
            ))
          )}
          {notifications.length > maxVisible && (
            <div
              className="px-4 py-3 border-t border-[#2E2E2E] text-center"
              style={{ borderColor: DIVIDER }}
            >
              <button
                type="button"
                className="text-sm font-medium shrink-0"
                style={{ color: AMBER }}
                onClick={onClose}
              >
                مشاهده تمام {notifications.length} اعلان
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(portalContent, document.body);
}
