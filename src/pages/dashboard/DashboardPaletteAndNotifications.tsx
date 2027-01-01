import {
  PlusIcon,
  FilePlus2Icon,
  ShoppingCartIcon,
  WalletIcon,
  ScaleIcon,
  BookOpenIcon,
  UsersIcon,
  PackageIcon,
  SettingsIcon,
  TrendingUp as TrendingUpIcon2,
  BookIcon,
} from 'lucide-react';

import type { CommandPaletteItem } from '@/components/ui/CommandPalette';

export function getDashboardCommandPaletteItems(): CommandPaletteItem[] {
  return [
    {
      key: 'new-entry',
      label: 'ثبت سند جدید',
      description: 'ایجاد سند حسابداری جدید',
      icon: <PlusIcon className="size-5" />,
      shortcut: 'N',
      section: 'actions',
      onSelect: () => (window.location.href = '#/new'),
      keywords: ['سند', 'ثبت', 'حسابداری', 'جديد'],
    },
    {
      key: 'new-invoice',
      label: 'فاکتور جدید',
      description: 'صدور فاکتور فروش',
      icon: <FilePlus2Icon className="size-5" />,
      shortcut: 'I',
      section: 'actions',
      onSelect: () => (window.location.href = '#/invoices/new'),
      keywords: ['فاکتور', 'فروش', 'صدور', 'جديد'],
    },
    {
      key: 'new-expense',
      label: 'مصروف جدید',
      description: 'ثبت هزینه کسب‌وکار',
      icon: <ShoppingCartIcon className="size-5" />,
      shortcut: 'E',
      section: 'actions',
      onSelect: () => (window.location.href = '#/expenses/new'),
      keywords: ['مصروف', 'هزینه', 'ثبت', 'جديد'],
    },
    {
      key: 'view-accounts',
      label: 'حساب‌ها',
      description: 'مشاهده و مدیریت حساب‌های نقد و بانکی',
      icon: <WalletIcon className="size-5" />,
      section: 'navigation',
      onSelect: () => (window.location.href = '#/accounts'),
      keywords: ['حساب', 'نقد', 'بانک', 'موجودی'],
    },
    {
      key: 'view-invoices',
      label: 'فاکتورها',
      description: 'لیست تمام فاکتورها',
      icon: <FilePlus2Icon className="size-5" />,
      section: 'navigation',
      onSelect: () => (window.location.href = '#/invoices'),
      keywords: ['فاکتور', 'لیست', 'فروش', 'خرید'],
    },
    {
      key: 'view-contacts',
      label: 'طرف حساب‌ها',
      description: 'مدیریت مشتریان و تأمین‌کنندگان',
      icon: <UsersIcon className="size-5" />,
      section: 'navigation',
      onSelect: () => (window.location.href = '#/contacts'),
      keywords: ['طرف', 'حساب', 'مشتری', 'تامین‌کننده'],
    },
    {
      key: 'view-entries',
      label: 'اسناد',
      description: 'مشاهه و جستجوی اسناد حسابداری',
      icon: <BookOpenIcon className="size-5" />,
      section: 'navigation',
      onSelect: () => (window.location.href = '#/entries'),
      keywords: ['سند', 'اسناد', 'جستجو', 'لیست'],
    },
    {
      key: 'trial-balance',
      label: 'تراز آزمایشی',
      description: 'تراز آزمایشی دوره جاری',
      icon: <ScaleIcon className="size-5" />,
      section: 'reports',
      onSelect: () => (window.location.href = '#/trial'),
      keywords: ['تراز', 'آزمایش', 'گزارش', 'ميزان'],
    },
    {
      key: 'pl-report',
      label: 'سود و زیان',
      description: 'گزارش سود و زیان دوره',
      icon: <TrendingUpIcon2 className="size-5" />,
      section: 'reports',
      onSelect: () => (window.location.href = '#/profit-loss'),
      keywords: ['سود', 'زیان', 'پي‌ال', 'گزارش'],
    },
    {
      key: 'bs-report',
      label: 'ترازنامه',
      description: 'ترازنامه کلی',
      icon: <ScaleIcon className="size-5" />,
      section: 'reports',
      onSelect: () => (window.location.href = '#/balance-sheet'),
      keywords: ['ترازنامه', 'بالانس', 'گزارش'],
    },
    {
      key: 'gl-report',
      label: 'دفتر کل',
      description: 'رکوردهای حسابداری با مانده جریانه',
      icon: <BookIcon className="size-5" />,
      section: 'reports',
      onSelect: () => (window.location.href = '#/general-ledger'),
      keywords: ['دفتر کل', 'رکورد', 'گزارش'],
    },
    {
      key: 'ar-ap-aging',
      label: 'ساختار بدهی/دریافتنی',
      description: 'گزارش سنی AR/AP',
      icon: <BookIcon className="size-5" />,
      section: 'reports',
      onSelect: () => (window.location.href = '#/ar-ap-aging'),
      keywords: ['AR', 'AP', 'گزارش'],
    },
    {
      key: 'cash-flow',
      label: 'جریان نقدینگی',
      description: 'گزارش جریان نقدینگی',
      icon: <WalletIcon className="size-5" />,
      section: 'reports',
      onSelect: () => (window.location.href = '#/reports/cf'),
      keywords: ['جریان', 'نقدینگی', 'کِش‌فلاو', 'گزارش'],
    },
    {
      key: 'expenses',
      label: 'مصروفات',
      description: 'مدیریت و گزارش مصروفات',
      icon: <ShoppingCartIcon className="size-5" />,
      section: 'navigation',
      onSelect: () => (window.location.href = '#/expenses'),
      keywords: ['مصروف', 'هزینه', 'گزارش', 'دسته‌بندی'],
    },
    {
      key: 'products',
      label: 'محصولات و خدمات',
      description: 'مدیریت کالا و خدمات',
      icon: <PackageIcon className="size-5" />,
      section: 'data',
      onSelect: () => (window.location.href = '#/products'),
      keywords: ['محصول', 'خدمت', 'کالا', 'قیمت'],
    },
    {
      key: 'settings',
      label: 'تنظیمات',
      description: 'تنظیمات کاربری و سیستم',
      icon: <SettingsIcon className="size-5" />,
      section: 'settings',
      onSelect: () => (window.location.href = '#/settings'),
      keywords: ['تنظیمات', 'پروفایل', 'سیستم', 'پیکربندی'],
    },
  ];
}

export interface DashboardNotification {
  id: string;
  type: 'overdue' | 'due-soon' | 'draft' | 'info';
  title: string;
  message?: string;
  timestamp: Date;
  read?: boolean;
  action?: { label: string; onClick: () => void };
  dismissible?: boolean;
}

import type { DashboardMetrics } from './metrics';

export function getDashboardNotifications(
  metrics: DashboardMetrics,
  accountsLength: number,
  overduePrimary: number,
  primaryExponent: number,
  formatMoneyPlain: (value: number, exponent: number) => string
): DashboardNotification[] {
  const notifs: DashboardNotification[] = [];

  if (metrics.overdueCount > 0) {
    notifs.push({
      id: 'overdue-invoices',
      type: 'overdue',
      title: `${metrics.overdueCount} فاکتور سررسید گذشته`,
      message:
        overduePrimary > 0
          ? `مبلغ: ${formatMoneyPlain(overduePrimary, primaryExponent)}`
          : undefined,
      timestamp: new Date(),
      action: { label: 'مشاهده', onClick: () => (window.location.href = '#/invoices') },
    });
  }

  if (metrics.dueSoonCount > 0) {
    notifs.push({
      id: 'due-soon-invoices',
      type: 'due-soon',
      title: `${metrics.dueSoonCount} فاکتور در ۷ روز آینده سررسید دارد`,
      timestamp: new Date(),
      action: { label: 'مشاهده', onClick: () => (window.location.href = '#/invoices') },
    });
  }

  if (metrics.draftEntriesCount > 0) {
    notifs.push({
      id: 'draft-entries',
      type: 'draft',
      title: `${metrics.draftEntriesCount} سند پیش‌نویس در انتظار ثبت نهایی`,
      timestamp: new Date(),
      action: { label: 'مشاهده', onClick: () => (window.location.href = '#/entries?status=draft') },
    });
  }

  if (accountsLength === 0) {
    notifs.push({
      id: 'no-accounts',
      type: 'info',
      title: 'حسابی تعریف نشده',
      message: 'برای شروع کار، اولین حساب را اضافه کنید',
      timestamp: new Date(),
      action: { label: 'افزودن حساب', onClick: () => (window.location.href = '#/accounts') },
    });
  }

  return notifs;
}
