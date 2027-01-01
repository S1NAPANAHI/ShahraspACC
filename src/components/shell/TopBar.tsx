import { type ReactNode, useState, useRef, useEffect, useCallback } from 'react';
import { LogOutIcon, MenuIcon, BellIcon, UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FullscreenToggle } from '@/components/ui/FullscreenToggle';
import { cn } from '@/lib/utils';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { NotificationCenter } from '@/components/ui/NotificationCenter';
import { useShell } from './AppShell';
import { Link } from 'react-router-dom';
import { formatJalali } from '@/components/ui/jalali';

interface TopBarProps {
  /** Logo/brand (override; default renders the SHAHRASP mark) */
  logo?: ReactNode;
  /** Whether the desktop sidebar is collapsed (unused — bar is full width edge-to-edge) */
  sidebarCollapsed?: boolean;
  /** Sidebar toggle handler (visible below md) */
  onSidebarToggle?: () => void;
  /** Whether sidebar is open on mobile */
  sidebarOpen?: boolean;
  /** User name for profile link */
  userName?: string;
  /** User avatar */
  userAvatar?: ReactNode;
  /** Logout handler */
  onLogout?: () => void;
}

export function TopBar({
  sidebarCollapsed: _sidebarCollapsed = false,
  onSidebarToggle,
  sidebarOpen,
  userName,
  userAvatar,
  onLogout,
}: TopBarProps) {
  const {
    commandPaletteItems = [],
    notifications = [],
    onMarkNotificationRead,
    onMarkAllNotificationsRead,
    onDismissNotification,
  } = useShell();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [notificationCenterOpen, setNotificationCenterOpen] = useState(false);
  const notificationRef = useRef<HTMLButtonElement>(null);

  // Global keyboard shortcuts: Escape closes overlays, ⌘K/Ctrl+K toggles CommandPalette
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Escape to close
    if (e.key === 'Escape') {
      setCommandPaletteOpen(false);
      setNotificationCenterOpen(false);
      return;
    }
    // ⌘K / Ctrl+K opens the CommandPalette globally
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setCommandPaletteOpen(prev => !prev);
      setNotificationCenterOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const unreadCount = notifications.filter(n => !n.read).length;
  const unreadCountFa = unreadCount.toLocaleString('fa-IR');

  // Profile link → /profile
  const profileLink =
    userName || userAvatar ? (
      <Button
        variant="ghost"
        size="icon"
        className="h-[var(--control-height)] w-[var(--control-height)] rounded-xl shrink-0 focus-visible:ring-2 focus-visible:ring-primary-300"
        aria-label="پروفایل"
        title="پروفایل"
        render={<Link to="/profile" />}
        nativeButton={false}
      >
        {userAvatar || <UserIcon className="size-5" />}
      </Button>
    ) : null;

  return (
    <>
      <header
        className={cn(
          'fixed top-0 z-40 h-[var(--topbar-height)] border-b',
          'bg-surface',
          'border-border-strong',
          'flex items-center justify-between gap-6',
          'px-4 md:px-6',
          'start-0 end-0'
        )}
        role="banner"
        dir="ltr"
      >
        {/* Left cluster: logout → bell → calendar date */}
        <div className="flex items-center gap-3 shrink-0">
          {onLogout && (
            <Button
              variant="ghost"
              size="icon"
              className="h-[var(--control-height)] w-[var(--control-height)] rounded-xl shrink-0 focus-visible:ring-2 focus-visible:ring-primary-300 text-danger-500"
              onClick={onLogout}
              aria-label="خروج"
              title="خروج"
            >
              <LogOutIcon className="size-5" />
            </Button>
          )}
          <Button
            ref={notificationRef}
            variant="ghost"
            size="icon"
            className="relative focus-visible:ring-2 focus-visible:ring-primary-300"
            onClick={() => {
              setNotificationCenterOpen(prev => !prev);
              setCommandPaletteOpen(false);
            }}
            aria-label={`اعلانات${unreadCount > 0 ? `، ${unreadCountFa} مورد نخوانده` : ''}`}
            aria-expanded={notificationCenterOpen}
            aria-haspopup="dialog"
          >
            <BellIcon
              className="size-5"
              style={{ color: notificationCenterOpen ? '#E0A030' : '#9A9A9A' }}
              aria-hidden="true"
            />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -end-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-text-inverse bg-danger-500">
                {unreadCount > 9 ? '9+' : unreadCountFa}
              </span>
            )}
          </Button>
          <span className="text-caption text-text-muted whitespace-nowrap shrink-0">
            {formatJalali(new Date())}
          </span>
        </div>

        {/* Center: software name */}
        <Link
          to="/"
          className="text-lg font-semibold tracking-tight text-text-primary shrink-0"
          aria-label="SHAHRASP — صفحه اصلی"
          title="SHAHRASP"
        >
          SHAHRASP
        </Link>

        {/* Right: full-screen control + user avatar */}
        <div className="flex items-center gap-1.5 shrink-0">
          <FullscreenToggle />
          {profileLink}
        </div>

        {/* Mobile sidebar toggle — hidden md+ */}
        {onSidebarToggle && (
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden focus-visible:ring-2 focus-visible:ring-primary-300"
            onClick={onSidebarToggle}
            aria-label={sidebarOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={sidebarOpen}
          >
            <MenuIcon className="size-5" />
          </Button>
        )}
      </header>

      {/* Command Palette Portal */}
      <CommandPalette
        items={commandPaletteItems}
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        placeholder="دستور یا جستجو..."
        title="دستورهای سریع"
      />

      {/* Notification Center Portal */}
      <NotificationCenter
        notifications={notifications}
        open={notificationCenterOpen}
        onClose={() => setNotificationCenterOpen(false)}
        onMarkRead={onMarkNotificationRead}
        onMarkAllRead={onMarkAllNotificationsRead}
        onDismiss={onDismissNotification}
        title="اعلانات"
      />
    </>
  );
}
