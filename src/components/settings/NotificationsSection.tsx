import { useEffect, useCallback } from 'react';
import { Bell, ChevronRight, X, CheckCircle, AlertTriangle, Clock, Download, Mail } from 'lucide-react';
import { useNotificationsStore } from '@/stores/notificationsStore';
import { ReactNode } from 'react';
import { toPersianDigits } from '@/lib/formatMoney';
import { formatJalali } from '@/components/ui/jalali';

const TYPE_LABELS: Record<string, string> = {
  overdue: 'سررسید گذشته',
  'due-soon': 'به‌زودی سررسید',
  draft: 'پیش‌نویس',
  backup: 'پشتیبان‌گیری',
  info: 'اطلاعات',
  success: 'موفقیت',
  warning: 'هشدار',
  error: 'خطا',
};

const TYPE_ICONS: Record<string, ReactNode> = {
  overdue: <AlertTriangle className="size-5" style={{ color: '#F87171' }} />,
  'due-soon': <Clock className="size-5" style={{ color: '#F59E0B' }} />,
  draft: <Mail className="size-5" style={{ color: '#3B82F6' }} />,
  backup: <Download className="size-5" style={{ color: '#14B8A6' }} />,
  info: <AlertTriangle className="size-5" style={{ color: '#3B82F6' }} />,
  success: <CheckCircle className="size-5" style={{ color: '#34D399' }} />,
  warning: <AlertTriangle className="size-5" style={{ color: '#F59E0B' }} />,
  error: <AlertTriangle className="size-5" style={{ color: '#F87171' }} />,
};

export default function NotificationsSection({ profile }: { profile: { id: string } }) {
  const {
    notifications,
    loading,
    loadAll,
    markRead,
    markAllRead,
    dismiss,
  } = useNotificationsStore();

  useEffect(() => {
    loadAll({ profile_id: profile.id });
  }, [loadAll, profile.id]);

  const handleMarkRead = useCallback(
    (id: string) => {
      markRead({ notification_id: id });
    },
    [markRead]
  );

  const handleMarkAllRead = useCallback(() => {
    markAllRead({ profile_id: profile.id });
  }, [markAllRead, profile.id]);

  const handleDismiss = useCallback(
    (id: string) => {
      dismiss({ notification_id: id });
    },
    [dismiss]
  );

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <section dir="rtl" id="settings-notifications" className="space-y-3">
        <div className="flex items-center gap-10 text-right mb-2">
          <Bell className="size-5 shrink-0" style={{ color: '#F59E0B' }} />
          <div className="flex flex-col items-end">
            <h4 className="text-sm font-semibold leading-none" style={{ color: '#F4F5F7', margin: 0 }}>
              اعلان‌ها
            </h4>
            <p className="text-[12px]" style={{ color: '#8E96A8', margin: 0, marginTop: '2px' }}>
              مدیریت اعلان‌ها و سررسیدها
            </p>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#262626] border border-[#333333] animate-pulse" />
            <div className="w-24 h-1.5 rounded-full bg-[#262626] border border-[#333333] animate-pulse" />
            <div className="w-16 h-1.5 rounded-full bg-[#262626] border border-[#333333] animate-pulse" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section dir="rtl" id="settings-notifications" className="space-y-3">
      <div className="flex items-center gap-10 text-right mb-2">
        <Bell className="size-5 shrink-0" style={{ color: '#F59E0B' }} />
        <div className="flex flex-col items-end">
          <h4 className="text-sm font-semibold leading-none" style={{ color: '#F4F5F7', margin: 0 }}>
            اعلان‌ها
          </h4>
          <p className="text-[12px]" style={{ color: '#8E96A8', margin: 0, marginTop: '2px' }}>
            مدیریت اعلان‌ها و سررسیدها
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="px-2 py-0.5 text-xs font-bold rounded-full"
            style={{
              background: '#F59E0B',
              color: '#0B0C0E',
            }}
          >
            همه خوانده‌شده
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <Bell className="size-12 mb-4" style={{ color: '#8E96A8', opacity: 0.5 }} aria-hidden="true" />
          <p className="text-text-secondary">هیچ اعلانی وجود ندارد</p>
          <p className="text-sm mt-1" style={{ color: '#8E96A8' }}>
            وقتی اتفاقی بیفتد، اینجا نمایش داده می‌شود
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(notification => {
            const Icon = TYPE_ICONS[notification.type] || <AlertTriangle className="size-5" style={{ color: '#F59E0B' }} />;
            const timeAgo = formatJalali(new Date(notification.timestamp));

            return (
              <button
                key={notification.id}
                type="button"
                onClick={() => handleMarkRead(notification.id)}
                onMouseDown={e => {
                  if (notification.action_label) {
                    e.stopPropagation();
                  }
                }}
                className={`
                  flex items-start gap-3 w-full p-3 rounded-lg transition-colors
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
                  ${notification.read ? 'hover:bg-surface-hover' : 'bg-selected-bg hover:bg-selected-bg'}
                `}
                role="menuitem"
                aria-label={`${TYPE_LABELS[notification.type] ?? notification.type}: ${notification.title}`}
              >
                <div className="shrink-0 mt-0.5" aria-hidden="true">
                  {Icon}
                </div>
                <div className="flex-1 min-w-0 text-start">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium truncate block">{notification.title}</span>
                    <span className="text-xs shrink-0" style={{ color: '#9A9A9A' }}>
                      {toPersianDigits(timeAgo)}
                    </span>
                  </div>
                  {notification.message && (
                    <p className="mt-1 text-sm truncate" style={{ color: '#9A9A9A' }}>
                      {notification.message}
                    </p>
                  )}
                  {notification.action_label && (
                    <span
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium"
                      style={{ color: '#3B82F6' }}
                    >
                      {notification.action_label}
                      <ChevronRight className="size-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
                {notification.dismissible !== false && (
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      handleDismiss(notification.id);
                    }}
                    className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-surface-hover transition-colors shrink-0"
                    aria-label="بستن اعلان"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
