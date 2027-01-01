import { useRef, useState } from 'react';
import { User, CreditCard, Folder, Lock, Save, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubSection {
  key: string;
  title: string;
  description: string;
}

interface SettingsGroup {
  key: string;
  label: string;
  icon: React.ElementType;
  subSections: SubSection[];
}

interface SettingsNavProps {
  groups: SettingsGroup[];
  activeKey: string;
  onSelect: (key: string) => void;
}

export const SETTINGS_GROUPS: SettingsGroup[] = [
  {
    key: 'account-business',
    label: 'حساب و کسبوکار',
    icon: User,
    subSections: [
      { key: 'profile', title: 'پروفایل شما', description: 'تصویر، نام کاربری و خروج' },
      { key: 'business-info', title: 'اطلاعات کسبوکار', description: 'نام و مشخصات کسبوکار' },
    ],
  },
  {
    key: 'financial',
    label: 'تنظیمات مالی',
    icon: CreditCard,
    subSections: [
      {
        key: 'currency-display',
        title: 'واحد پول و اعداد',
        description: 'واحد پایه، نماد و اعداد فارسی',
      },
      {
        key: 'calendar',
        title: 'تقویم و منطقه زمانی',
        description: 'تقویم شمسی/میلادی و منطقه زمانی',
      },
      { key: 'fiscal', title: 'سال مالی و دوره‌ها', description: 'تاریخ شروع سال مالی' },
      { key: 'tax', title: 'مالیات و عوارض', description: 'نرخ مالیات و toward شامل' },
      { key: 'payment', title: 'روش‌های پرداخت', description: 'روش‌های پرداخت فعال' },
    ],
  },
  {
    key: 'accounting',
    label: 'حسابداری و اسناد',
    icon: Folder,
    subSections: [
      {
        key: 'numbering',
        title: 'قالب شماره‌گذاری اسناد',
        description: 'پیشوند، قالب و شمارنده اسناد',
      },
      { key: 'categories', title: 'دسته‌بندی‌ها', description: 'دسته‌بندی کالا و خدمت' },
      {
        key: 'accounts',
        title: 'سرفصل‌های حسابداری',
        description: 'سرفصل‌ها و پیش‌فرض‌های حسابداری',
      },
      { key: 'invoice', title: 'قالب فاکتور و چاپ', description: 'قالب فاکتور و تنظیمات چاپ' },
    ],
  },
  {
    key: 'users-security',
    label: 'کاربران و امنیت',
    icon: Lock,
    subSections: [
      { key: 'users', title: 'کاربران و دسترسی‌ها', description: 'پروفایل فعال و نام نمایشی' },
      { key: 'security', title: 'امنیت و قفل برنامه', description: 'تغییر رمز عبور' },
    ],
  },
  {
    key: 'data-system',
    label: 'داده و سیستم',
    icon: Save,
    subSections: [
      {
        key: 'backup',
        title: 'پشتیبان‌گیری و بازیابی',
        description: 'پشتیبان‌گیری و بازیابی پایگاه داده',
      },
      { key: 'notifications', title: 'اعلان‌ها', description: 'اعلان‌های برنامه' },
      { key: 'sync', title: 'همگام‌سازی و اتصال‌ها', description: 'همگام‌سازی با سرویس‌ها' },
      { key: 'about', title: 'درباره', description: 'نسخه، مجوز و اطلاعات پایگاه داده' },
    ],
  },
];

function GroupItem({
  group,
  active,
  onClick,
}: {
  group: SettingsGroup;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      data-key={group.key}
      onClick={onClick}
      aria-current={active ? 'true' : undefined}
      className={cn(
        'flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm text-right transition-colors',
        active
          ? 'bg-[rgba(245,158,11,0.12)] text-[#F59E0B] font-medium rounded-[10px] border-none'
          : 'text-text-secondary hover:bg-surface/50 border border-transparent hover:border-white/10'
      )}
      style={
        active
          ? { borderInlineStartColor: '#F59E0B', borderInlineStartWidth: '3px' }
          : undefined
      }
    >
      <group.icon className="size-4 shrink-0" />
      <div className="min-w-0 flex flex-col">
        <span dir="auto" className="leading-none font-medium text-right">
          {group.label}
        </span>
      </div>
    </button>
  );
}

function MobileItem({
  item,
  active,
  onClick,
}: {
  item: SubSection;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      data-key={item.key}
      onClick={onClick}
      aria-current={active ? 'true' : undefined}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg border border-transparent px-3 py-2 text-sm text-right transition-colors',
        active
          ? 'bg-primary/10 text-primary font-medium border-s border-primary/40'
          : 'text-text-secondary hover:bg-surface/50'
      )}
    >
      <span dir="auto" className="shrink-0 text-right">
        {item.title}
      </span>
    </button>
  );
}

function MobileGroup({
  group,
  items,
  activeKey,
  onSelect,
  open,
  onToggle,
}: {
  group: SettingsGroup;
  items: SubSection[];
  activeKey: string;
  onSelect: (key: string) => void;
  open: boolean;
  onToggle: () => void;
}) {
  const active = activeKey === group.key;
  return (
    <div key={group.key} className="flex flex-col gap-1">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-2 text-xs font-semibold uppercase tracking-wider text-right text-text-secondary hover:bg-surface/50 hover:border-white/5 transition-colors',
          open ? 'bg-surface/50 border-white/10' : ''
        )}
      >
        <group.icon className="size-3.5 shrink-0" />
        <span dir="auto" className="text-right">
          {group.label}
        </span>
        {active && (
          <span className="shrink-0 rounded-full border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
            فعال
          </span>
        )}
        <ChevronDown
          className={cn(
            'size-3 shrink-0 transition-transform duration-200',
            open ? 'rotate-180' : ''
          )}
        />
      </button>
      {open && (
        <div className="flex flex-col gap-0.5">
          {items.map(item => (
            <MobileItem
              key={item.key}
              item={item}
              active={activeKey === item.key}
              onClick={() => onSelect(group.key)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SettingsNav({
  groups = SETTINGS_GROUPS,
  activeKey,
  onSelect,
}: SettingsNavProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [openGroups, setOpenGroups] = useState<Set<string>>(
    activeKey ? new Set([activeKey]) : new Set()
  );
  const activeGroup = groups.find(g => g.key === activeKey);
  const toggleGroup = (key: string) => {
    setOpenGroups(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleListKeyDown = (event: React.KeyboardEvent) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const container = listRef.current;
    if (!container) return;
    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('button[data-key]'));
    if (buttons.length === 0) return;
    const active = document.activeElement;
    const currentIndex = buttons.indexOf(active as HTMLButtonElement);
    let nextIndex: number;
    if (event.key === 'ArrowDown') {
      nextIndex = currentIndex === -1 ? 0 : Math.min(currentIndex + 1, buttons.length - 1);
    } else if (event.key === 'ArrowUp') {
      nextIndex = currentIndex === -1 ? 0 : Math.max(currentIndex - 1, 0);
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else {
      nextIndex = buttons.length - 1;
    }
    buttons[nextIndex]?.focus();
  };

  return (
    <div dir="rtl" className="shrink-0 p-4 pr-12 lg:border-e border-white/10 flex flex-col w-full">
      {/* Desktop: 5 group items, one icon each; sub-section titles listed under the label */}
      <div ref={listRef} onKeyDown={handleListKeyDown} className="hidden lg:flex flex-col gap-1">
        {groups.map(group => (
          <div key={group.key} className="flex flex-col gap-1">
            <GroupItem
              group={group}
              active={activeKey === group.key}
              onClick={() => onSelect(group.key)}
            />
          </div>
        ))}
      </div>
      {/* Mobile: 5 collapsible accordions, one per group, opened on the active group */}
      <div className="lg:hidden flex flex-col gap-2">
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-surface/50 px-2.5 py-1.5 text-[11px]">
          <span className="font-semibold uppercase tracking-wider text-text-secondary">
            در حال نمایش
          </span>
          {activeGroup && (
            <span dir="auto" className="text-text-primary">
              {activeGroup.label}
            </span>
          )}
        </div>
        {groups.map(group => (
          <MobileGroup
            key={group.key}
            group={group}
            items={group.subSections}
            activeKey={activeKey}
            onSelect={onSelect}
            open={openGroups.has(group.key)}
            onToggle={() => toggleGroup(group.key)}
          />
        ))}
      </div>
    </div>
  );
}
