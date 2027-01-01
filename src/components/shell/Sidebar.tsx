import { type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboardIcon,
  CalendarIcon,
  ListTreeIcon,
  BookOpenIcon,
  ScaleIcon,
  FileTextIcon,
  TrendingUpIcon,
  LayersIcon,
  BookIcon,
  UsersIcon,
  FolderIcon,
  ReceiptIcon,
  BanknoteIcon,
  DollarSignIcon,
  CalendarRangeIcon,
  ChevronRightIcon,
  ChevronLeftIcon,
  HandCoinsIcon,
  PackageIcon,
  UserIcon,
} from 'lucide-react';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  badge?: string | number;
}

interface SidebarProps {
  /** Navigation items */
  items?: NavItem[];
  /** Whether sidebar is collapsed on desktop */
  collapsed?: boolean;
  /** Mobile: whether sidebar is open */
  open?: boolean;
  /** Mobile: close sidebar */
  onClose?: () => void;
  /** Callback to toggle collapsed state */
  onToggleCollapsed?: () => void;
  /** Custom content at the bottom */
  footer?: ReactNode;
}

/** Default navigation items matching existing routes (plan §5.2 IA). */
export const defaultNavItems: NavItem[] = [
  { to: '/', label: 'خانه', icon: <LayoutDashboardIcon className="size-5" /> },
  { to: '/chart-of-accounts', label: 'نمایه حساب‌ها', icon: <ListTreeIcon className="size-5" /> },
  { to: '/calendar', label: 'تقویم', icon: <CalendarIcon className="size-5" /> },
  { to: '/fiscal-periods', label: 'دوره‌های مالی', icon: <CalendarRangeIcon className="size-5" /> },
  { to: '/entries', label: 'اسناد', icon: <BookOpenIcon className="size-5" /> },
  { to: '/trial', label: 'تراز آزمایشی', icon: <ScaleIcon className="size-5" /> },
  { to: '/profit-loss', label: 'سود و زیان', icon: <TrendingUpIcon className="size-5" /> },
  { to: '/balance-sheet', label: 'ترازنامه', icon: <LayersIcon className="size-5" /> },
  { to: '/general-ledger', label: 'دفتر کل', icon: <BookIcon className="size-5" /> },
  { to: '/ar-ap-aging', label: 'ساختار بدهی/دریافتنی', icon: <HandCoinsIcon className="size-5" /> },
  { to: '/cash-flow', label: 'جریان نقدی', icon: <DollarSignIcon className="size-5" /> },
  { to: '/invoices', label: 'فاکتورها', icon: <FileTextIcon className="size-5" /> },
  { to: '/documents', label: 'مدارک', icon: <FolderIcon className="size-5" /> },
  { to: '/contacts', label: 'طرف حساب‌ها', icon: <UsersIcon className="size-5" /> },
  { to: '/expenses', label: 'هزینه‌ها', icon: <ReceiptIcon className="size-5" /> },
  { to: '/cheques', label: 'چک‌ها', icon: <BanknoteIcon className="size-5" /> },
  { to: '/products', label: 'محصولات و خدمات', icon: <PackageIcon className="size-5" /> },
  { to: '/profile', label: 'پروفایل', icon: <UserIcon className="size-5" /> },
];

function NavItemComponent({
  item,
  isActive,
  collapsed,
  onClick,
}: {
  item: NavItem;
  isActive: boolean;
  collapsed: boolean;
  onClick: () => void;
}) {
  return (
    <NavLink
      to={item.to}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300',
        !isActive && 'text-text-secondary hover:bg-surface-alt hover:text-text-primary',
        isActive && 'bg-primary-500 text-text-inverse',
        collapsed && 'justify-center px-2'
      )}
      title={collapsed ? item.label : undefined}
      aria-current={isActive ? 'page' : undefined}
    >
      <span className="shrink-0" aria-hidden="true">
        {item.icon}
      </span>
      {!collapsed && (
        <span className={isActive ? 'font-semibold' : 'font-medium'}>{item.label}</span>
      )}
      {item.badge && !collapsed && (
        <span
          className="ms-auto px-1.5 py-0.5 text-micro font-semibold rounded-full tabular-nums"
          style={{
            background: isActive ? 'rgba(255, 255, 255, 0.28)' : 'var(--color-surface-alt)',
            color: isActive ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
          }}
        >
          {typeof item.badge === 'number' ? item.badge.toLocaleString('fa-IR') : item.badge}
        </span>
      )}
    </NavLink>
  );
}

export function Sidebar({
  items = defaultNavItems,
  collapsed = false,
  open = false,
  onClose,
  onToggleCollapsed,
  footer,
}: SidebarProps) {
  const location = useLocation();

  const handleItemClick = () => {
    if (onClose) onClose();
  };

  const sidebarContent = (
    <div
      className={cn(
        'flex flex-col h-full',
        'bg-surface border-e',
        'border-border',
        collapsed ? 'w-16' : 'w-64',
        'transition-all duration-200 ease-in-out'
      )}
      role="navigation"
      aria-label="منوی اصلی"
    >
      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1" aria-label="بخش‌های برنامه">
        {items.map(item => (
          <NavItemComponent
            key={item.to}
            item={item}
            isActive={
              location.pathname === item.to ||
              (item.to !== '/' && location.pathname.startsWith(item.to + '/'))
            }
            collapsed={collapsed}
            onClick={handleItemClick}
          />
        ))}
      </nav>

      {/* Footer */}
      {footer && (
        <div className={cn('border-t p-3 border-border', collapsed && 'hidden')}>{footer}</div>
      )}
      {/* Collapse toggle — always visible in desktop mode */}
      {onToggleCollapsed && (
        <div className="border-t p-3 border-border">
          <button
            className="w-full flex items-center justify-center px-3 py-2 rounded-lg transition-colors hover:bg-surface-alt"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? 'باز کردن منوی جانبی' : 'بستن منوی جانبی'}
            aria-expanded={!collapsed}
          >
            {collapsed ? (
              <ChevronLeftIcon className="size-5 transition-transform duration-200" aria-hidden="true" />
            ) : (
              <ChevronRightIcon className="size-5 transition-transform duration-200" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </div>
  );

  // Desktop: render as fixed sidebar starting below TopBar
  // Mobile: render inside Sheet
  return (
    <>
      {/* Desktop sidebar — full height at inline-start (right in RTL);
          starts below TopBar (top-[var(--topbar-height)]) */}
      <div className="hidden md:block md:fixed md:top-[var(--topbar-height)] md:bottom-0 md:start-0 md:z-30">
        {sidebarContent}
      </div>

      {/* Mobile drawer — controlled by AppShell/`open`; the toggle button
          lives in TopBar (single trigger, no duplicate SheetTrigger). */}
      <Sheet
        open={open}
        onOpenChange={v => {
          if (!v) onClose?.();
        }}
      >
        <SheetContent side="start" className="w-72 max-w-[85vw]">
          {sidebarContent}
        </SheetContent>
      </Sheet>
    </>
  );
}
