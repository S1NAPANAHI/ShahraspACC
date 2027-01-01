import { type ReactNode } from 'react';
import {
  PlusIcon,
  FilePlus2Icon,
  ShoppingCartIcon,
  WalletIcon,
  ScaleIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  LandmarkIcon,
  ReceiptIcon,
} from 'lucide-react';

import type { DashboardMetrics } from './metrics';
import { formatMoneyPlain } from '@/lib/formatMoney';

export interface KpiConfig {
  label: string;
  value: number;
  hint?: string;
  delta?: { text: string; direction: 'up' | 'down' | 'flat' } | null;
  to: string;
  tone?: 'positive' | 'negative';
  icon: ReactNode;
  spanClass: string;
  spark?: number[];
  sparkWide?: boolean;
}

export function getKpiConfigs(
  metrics: DashboardMetrics,
  primaryCurrency: string,
  primaryExponent: number,
  secondaryCash: Array<[string, number]>,
  overduePrimary: number,
  incomeDelta: { text: string; direction: 'up' | 'down' | 'flat' } | null,
  expenseDelta: { text: string; direction: 'up' | 'down' | 'flat' } | null
): KpiConfig[] {
  return [
    {
      label: 'دریافتی‌ها',
      value: metrics.receivablesByCurrency[primaryCurrency]?.open ?? 0,
      delta:
        overduePrimary > 0
          ? {
              text: `سررسید گذشته: ${formatMoneyPlain(overduePrimary, primaryExponent)}`,
              direction: 'down' as const,
            }
          : { text: 'بدون تغییر', direction: 'flat' as const },
      hint: overduePrimary > 0 ? undefined : 'فاکتورهای ارسال‌شده باز',
      to: '/invoices',
      tone: overduePrimary > 0 ? 'negative' : undefined,
      icon: <ReceiptIcon className="size-4.5" />,
      spanClass: 'sm:col-span-1 xl:col-span-1',
      spark: metrics.monthly.map(m => m.income),
    },
    {
      label: 'پرداختنی‌ها',
      value: metrics.payablesByCurrency[primaryCurrency] ?? 0,
      hint: 'مانده بدهی به تأمین‌کنندگان و وام‌ها',
      to: '/chart-of-accounts',
      icon: <LandmarkIcon className="size-4.5" />,
      spanClass: 'sm:col-span-1 xl:col-span-1',
      spark: metrics.monthly.map(m => m.expense),
    },
    {
      label: 'نقد و بانک',
      value: metrics.cashByCurrency[primaryCurrency] ?? 0,
      hint: secondaryCash.length > 0 ? undefined : 'موجودی حساب‌های نقد و بانک',
      to: '/chart-of-accounts',
      icon: <WalletIcon className="size-4.5" />,
      spanClass: 'sm:col-span-2 xl:col-span-2',
      spark: metrics.monthly.map(m => m.net),
      sparkWide: true,
    },
    {
      label: 'خالص درآمد',
      value: metrics.currentMonth.income - metrics.currentMonth.expense,
      delta: (() => {
        if (incomeDelta) return { text: incomeDelta.text, direction: incomeDelta.direction };
        if (expenseDelta) return { text: expenseDelta.text, direction: expenseDelta.direction };
        return { text: 'بدون تغییر', direction: 'flat' as const };
      })(),
      hint: 'درآمد منهای هزینه این ماه',
      to: '/trial',
      tone: metrics.currentMonth.income >= metrics.currentMonth.expense ? 'positive' : 'negative',
      icon:
        metrics.currentMonth.income >= metrics.currentMonth.expense ? (
          <TrendingUpIcon className="size-4.5" />
        ) : (
          <TrendingDownIcon className="size-4.5" />
        ),
      spanClass: 'sm:col-span-2 xl:col-span-2',
      spark: metrics.monthly.map(m => m.net),
    },
  ];
}

export interface QuickActionConfig {
  key: string;
  label: string;
  icon: ReactNode;
  to: string;
  visible: boolean;
  shortcut: string;
}

export function getQuickActions(visible: (path: string) => boolean): QuickActionConfig[] {
  return [
    {
      key: 'new-entry',
      label: 'ثبت سند',
      icon: <PlusIcon className="size-4.5" />,
      to: '/new',
      visible: visible('/new'),
      shortcut: 'N',
    },
    {
      key: 'new-invoice',
      label: 'فاکتور جدید',
      icon: <FilePlus2Icon className="size-4.5" />,
      to: '/invoices/new',
      visible: visible('/invoices/new'),
      shortcut: 'I',
    },
    {
      key: 'new-expense',
      label: 'مصروف جدید',
      icon: <ShoppingCartIcon className="size-4.5" />,
      to: '/expenses/new',
      visible: true,
      shortcut: 'E',
    },
    {
      key: 'trial-balance',
      label: 'تراز آزمایشی',
      icon: <ScaleIcon className="size-4.5" />,
      to: '/trial',
      visible: visible('/trial'),
      shortcut: 'T',
    },
  ].filter(a => a.visible);
}
