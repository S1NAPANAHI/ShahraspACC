import { type ReactNode, createContext, useContext, useState, useCallback, useMemo } from 'react';
import { Outlet } from 'react-router-dom';
import { TopBar } from './TopBar';
import { Sidebar, defaultNavItems } from './Sidebar';
import KpiCard from '@/components/ui/KpiCard';
import { cn } from '@/lib/utils';

interface AppShellProps {
  /** Top bar logo (override; default renders the derived page title) */
  logo?: ReactNode;
  /** Business name shown in the sidebar brand block */
  brandName?: string;
  /** User name shown next to the header avatar */
  userName?: string;
  /** @deprecated no longer rendered (avatar navigates to /profile) */
  userEmail?: string;
  /** @deprecated no longer rendered (see /profile page) */
  userMeta?: string;
  /** User avatar */
  userAvatar?: ReactNode;
  /** Logout handler (rail bottom + profile page) */
  onLogout?: () => void;
  /** Sidebar navigation items */
  navItems?: typeof defaultNavItems;
  /** Whether sidebar is collapsed on desktop */
  sidebarCollapsed?: boolean;
  /** Toggle sidebar collapsed state */
  onToggleSidebarCollapsed?: () => void;
  /** Custom sidebar footer */
  sidebarFooter?: ReactNode;
  /** Custom toolbar footer */
  toolbarFooter?: ReactNode;
  /** KPI cards to show in dashboard area */
  kpiCards?: Array<{
    label: string;
    value: number;
    exponent: number;
    unit?: string;
    hint?: string;
    icon?: ReactNode;
    tone?: 'default' | 'positive' | 'negative';
  }>;
  /** Children (page content) - alternative to Outlet */
  children?: ReactNode;
  /** Command palette items for global search */
  commandPaletteItems?: Array<{
    key: string;
    label: string;
    description?: string;
    icon?: ReactNode;
    shortcut?: string;
    section?: string;
    onSelect: () => void;
    keywords?: string[];
    disabled?: boolean;
  }>;
  /** Notifications for notification center */
  notifications?: Array<{
    id: string;
    type: 'overdue' | 'due-soon' | 'draft' | 'backup' | 'info' | 'success' | 'warning' | 'error';
    title: string;
    message?: string;
    timestamp: Date;
    read?: boolean;
    action?: { label: string; onClick: () => void };
    dismissible?: boolean;
  }>;
  /** Notification handlers */
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  onDismissNotification?: (id: string) => void;
}

// Context for shell-wide state (command palette, notifications)
interface ShellContextValue {
  commandPaletteItems: AppShellProps['commandPaletteItems'];
  notifications: AppShellProps['notifications'];
  onMarkNotificationRead: AppShellProps['onMarkNotificationRead'];
  onMarkAllNotificationsRead: AppShellProps['onMarkAllNotificationsRead'];
  onDismissNotification: AppShellProps['onDismissNotification'];
  setCommandPaletteItems: (items: AppShellProps['commandPaletteItems']) => void;
  setNotifications: (notifications: AppShellProps['notifications']) => void;
}

const ShellContext = createContext<ShellContextValue | null>(null);

export function useShell() {
  const context = useContext(ShellContext);
  if (!context) {
    return {
      commandPaletteItems: [],
      notifications: [],
      onMarkNotificationRead: () => {},
      onMarkAllNotificationsRead: () => {},
      onDismissNotification: () => {},
      setCommandPaletteItems: () => {},
      setNotifications: () => {},
    } as ShellContextValue;
  }
  return context;
}

export function AppShell({
  logo,
  userName,
  userAvatar,
  onLogout,
  navItems = defaultNavItems,
  sidebarCollapsed = false,
  onToggleSidebarCollapsed,
  sidebarFooter,
  kpiCards,
  children,
  commandPaletteItems: initialCommandPaletteItems = [],
  notifications: initialNotifications = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onDismissNotification,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandPaletteItems, setCommandPaletteItems] = useState<
    AppShellProps['commandPaletteItems']
  >(initialCommandPaletteItems);
  const [notifications, setNotifications] =
    useState<AppShellProps['notifications']>(initialNotifications);

  const handleSidebarToggle = useCallback(() => {
    setSidebarOpen(prev => !prev);
  }, []);

  const handleSidebarClose = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const handleSidebarCollapsedToggle = useCallback(() => {
    onToggleSidebarCollapsed?.();
  }, [onToggleSidebarCollapsed]);

  const shellContextValue = useMemo<ShellContextValue>(
    () => ({
      commandPaletteItems,
      notifications,
      onMarkNotificationRead,
      onMarkAllNotificationsRead,
      onDismissNotification,
      setCommandPaletteItems,
      setNotifications,
    }),
    [
      commandPaletteItems,
      notifications,
      onMarkNotificationRead,
      onMarkAllNotificationsRead,
      onDismissNotification,
      setCommandPaletteItems,
      setNotifications,
    ]
  );

  return (
    <ShellContext.Provider value={shellContextValue}>
      <div data-workspace className="min-h-screen bg-bg">
        {/* Top Bar */}
        <TopBar
          logo={logo}
          sidebarCollapsed={sidebarCollapsed}
          onSidebarToggle={handleSidebarToggle}
          sidebarOpen={sidebarOpen}
          userName={userName}
          userAvatar={userAvatar}
          onLogout={onLogout}
        />

        {/* Main Layout */}
        <div className="flex pt-[var(--topbar-height)] min-h-screen">
          {/* Sidebar */}
          <Sidebar
            items={navItems}
            collapsed={sidebarCollapsed}
            open={sidebarOpen}
            onClose={handleSidebarClose}
            footer={sidebarFooter}
            onToggleCollapsed={handleSidebarCollapsedToggle}
          />

          {/* Content Area — shell owns page padding (single source) */}
          <main
            className={cn(
              'flex-1 overflow-auto transition-all duration-200',
              sidebarCollapsed ? 'md:ms-16' : 'md:ms-64'
            )}
          >
            <div className="w-full px-4 py-6 lg:px-8">
              {/* KPI Cards Grid */}
              {kpiCards && kpiCards.length > 0 && (
                <div
                  className="grid gap-4 mb-6"
                  style={{
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  }}
                  role="region"
                  aria-label="شاخص‌های کلیدی"
                >
                  {kpiCards.map((kpi, index) => (
                    <KpiCard
                      key={index}
                      label={kpi.label}
                      value={kpi.value}
                      exponent={kpi.exponent}
                      unit={kpi.unit}
                      hint={kpi.hint}
                      icon={kpi.icon}
                      tone={kpi.tone}
                      digits="fa"
                    />
                  ))}
                </div>
              )}

              {/* Page Content */}
              {children ?? <Outlet />}
            </div>
          </main>
        </div>
      </div>
    </ShellContext.Provider>
  );
}
