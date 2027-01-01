import { Suspense, lazy, useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAccountsStore } from '@/stores/accountsStore';
import { useEntriesStore } from '@/stores/entriesStore';
import { useInvoiceStore } from '@/stores/invoiceStore';
import { useExpenseStore } from '@/stores/expenseStore';
import { useProfileStore } from '@/stores/profileStore';
import KpiCard from '@/components/ui/KpiCard';
import { Button } from '@/components/ui/button';
import { formatJalali } from '@/components/ui/jalali';
import { formatMoneyPlain } from '@/lib/formatMoney';
import DashboardSkeleton from './dashboard/DashboardSkeleton';
import OnboardingCard from './dashboard/OnboardingCard';
import RecentPanels, { type RecentInvoice } from './dashboard/RecentPanels';
import TasksStrip from './dashboard/TasksStrip';
import ExpensesByCategory from './dashboard/ExpensesByCategory';
import CashAccountsMiniList from './dashboard/CashAccountsMiniList';
import { DashboardEmptyStates } from './dashboard/EmptyState';
import { deltaOf } from './dashboard/delta';
import { computeDashboardMetrics } from './dashboard/metrics';
import { useShell } from '@/components/shell/AppShell';
import { entryStatusLabel, invoiceStatusLabel } from '@/lib/statusLabels';
import { getKpiConfigs, getQuickActions } from './dashboard/DashboardConfig';
import { handleDashboardShortcuts } from './dashboard/DashboardShortcuts';
import {
  getDashboardCommandPaletteItems,
  getDashboardNotifications,
} from './dashboard/DashboardPaletteAndNotifications';
import { useNotificationsStore } from '@/stores/notificationsStore';
import {
  createNotification,
} from '@/lib/ipc/notifications';

const CashFlowChart = lazy(() => import('./dashboard/CashFlowChart'));

/**
 * Home dashboard (route `/`): ALWAYS renders the full chrome once loads
 * settle (D-042). Money-first KPIs (S-033): cash/bank (11xx rule),
 * receivables open/overdue, payables, income/expense this Jalali month
 * vs previous — all computed from loaded stores (D-038), per currency
 * (D-012), plus tasks strip, 6-month cash chart, recent panels.
 * Phase 5 Polish: keyboard-first, empty states, accessibility, command palette integration.
 */
export default function DashboardPage() {
  const accounts = useAccountsStore(s => s.accounts);
  const invoices = useInvoiceStore(s => s.invoices);
  const entries = useEntriesStore(s => s.entries);
  const expenses = useExpenseStore(s => s.expenses);
  const loadAccounts = useAccountsStore(s => s.load);
  const loadInvoices = useInvoiceStore(s => s.loadAll);
  const loadEntries = useEntriesStore(s => s.load);
  const loadExpenses = useExpenseStore(s => s.loadAll);
  const setCurrentInvoice = useInvoiceStore(s => s.setCurrent);
  const profile = useProfileStore(s => s.profile);
  const modules = profile?.modules || [];

  const { setCommandPaletteItems, setNotifications } = useShell();

  const [settled, setSettled] = useState(false);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    const errors: string[] = [];
    const track = (label: string, p: Promise<unknown>) =>
      p.catch(e => {
        errors.push(`${label}: ${e instanceof Error ? e.message : String(e)}`);
      });
    Promise.allSettled([
      track('accounts', loadAccounts()),
      track('invoices', loadInvoices()),
      track('entries', loadEntries()),
      track('expenses', loadExpenses()),
    ]).then(() => {
      if (!cancelled) {
        setLoadErrors(errors);
        setSettled(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [loadAccounts, loadInvoices, loadEntries, loadExpenses]);

  const visible = (path: string) => {
    const required = GATES[path];
    return !required || required.some(m => modules.includes(m));
  };

  const today = useMemo(() => new Date(), []);
  const timeStr = today.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
  const primaryCurrency = profile?.currency ?? 'IRR';
  const metrics = useMemo(
    () =>
      computeDashboardMetrics({
        accounts,
        entries,
        invoices,
        expenses,
        primaryCurrency,
        today,
      }),
    [accounts, entries, invoices, expenses, primaryCurrency, today]
  );

  const exponentFor = (currency: string) =>
    accounts.find(a => a.currency === currency)?.minor_unit_exponent ?? 2;

  const openInvoice = useCallback(
    (invoice: RecentInvoice) => {
      const found = invoices.find(i => String(i.id) === String(invoice.id));
      if (!found) return;
      setCurrentInvoice(found);
      window.location.hash = '#/invoices/edit';
    },
    [invoices, setCurrentInvoice]
  );

  const pad = (n: number) => String(n).padStart(2, '0');
  const todayISO = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const primaryExponent = exponentFor(primaryCurrency);
  const overduePrimary = metrics.receivablesByCurrency[primaryCurrency]?.overdue ?? 0;
  const secondaryCash = Object.entries(metrics.cashByCurrency).filter(
    ([cur, v]) => cur !== primaryCurrency && v !== 0
  );
  const hasTasks =
    metrics.overdueCount > 0 || metrics.dueSoonCount > 0 || metrics.draftEntriesCount > 0;
  const rawIncomeDelta = deltaOf(metrics.currentMonth.income, metrics.previousMonth.income);
  const rawExpenseDelta = deltaOf(
    metrics.currentMonth.expense,
    metrics.previousMonth.expense,
    true
  );
  const incomeDelta = rawIncomeDelta ?? { text: 'بدون تغییر', direction: 'flat' as const };
  const expenseDelta = rawExpenseDelta ?? { text: 'بدون تغییر', direction: 'flat' as const };

  // Build command palette items for this dashboard
  const commandPaletteItems = useMemo(() => getDashboardCommandPaletteItems(), []);

  const { notifications: storeNotifications, loadAll } =
    useNotificationsStore();

  // Build notifications from metrics
  const notifications = useMemo(
    () =>
      getDashboardNotifications(
        metrics,
        accounts.length,
        overduePrimary,
        primaryExponent,
        formatMoneyPlain
      ),
    [metrics, overduePrimary, primaryExponent, accounts.length]
  );

  // Load existing notifications from backend on mount
  useEffect(() => {
    loadAll({ profile_id: profile?.id ?? '' });
  }, [loadAll, profile?.id]);

  // Create new notifications from metrics in backend
  useEffect(() => {
    const existingIds = new Set(storeNotifications.map(n => n.id));
    for (const n of notifications) {
      if (!existingIds.has(n.id)) {
        createNotification({
          profile_id: profile?.id ?? '',
          type: n.type,
          title: n.title,
          message: n.message ?? null,
          timestamp: n.timestamp.toISOString(),
          action_type: n.action?.label ?? null,
          action_label: n.action?.label ?? null,
          dismissible: n.dismissible ?? true,
        }).catch(err => console.error('Failed to create notification:', err));
      }
    }
  }, [notifications, storeNotifications, profile?.id]);

  // Update shell context with command palette items and notifications
  useEffect(() => {
    setCommandPaletteItems(commandPaletteItems);
    setNotifications(notifications);
  }, [commandPaletteItems, notifications, setCommandPaletteItems, setNotifications]);

  // Keyboard shortcuts handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      handleDashboardShortcuts(e, visible);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [visible]);

  const kpis = useMemo(
    () =>
      getKpiConfigs(
        metrics,
        primaryCurrency,
        primaryExponent,
        secondaryCash,
        overduePrimary,
        incomeDelta,
        expenseDelta
      ),
    [
      metrics,
      primaryCurrency,
      primaryExponent,
      secondaryCash,
      overduePrimary,
      incomeDelta,
      expenseDelta,
    ]
  );

  const quickActions = useMemo(() => getQuickActions(visible), [visible]);

  if (!settled) return <DashboardSkeleton />;

  if (loadErrors.length > 0) {
    return (
      <section aria-label="خانه" className="w-full">
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">خطا در بارگذاری داده‌ها</p>
          <ul className="mt-2 list-disc pr-5">
            {loadErrors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="خانه" className="w-full">
      {/* Page Header with Quick Actions */}
      <header className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-text-primary">خانه</h2>
          <p className="mt-1 text-sm text-text-secondary">
            {profile?.business_name ? `${profile.business_name} · ` : ''}
            آخرین به‌روزرسانی: {formatJalali(today)} — {timeStr}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {quickActions.map(action => (
            <Button
              key={action.key}
              variant="outline"
              size="sm"
              className="gap-2"
              render={<Link to={action.to} />}
              aria-label={`${action.label} (${action.shortcut})`}
            >
              {action.icon}
              <span className="hidden sm:inline">{action.label}</span>
            </Button>
          ))}
        </div>
      </header>

      {/* Top indicators grid: row 1 Rec(1)|Pay(1)|Cash(2); row 2 Tasks(2)|NetInc(2) */}
      <div
        className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        role="region"
        aria-label="شاخص‌های کلیدی"
      >
        {/* Row 1: Receivables(1), Payables(1), Cash(2) */}
        {[kpis[0], kpis[1], kpis[2]].map(kpi => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className={`block ${kpi.spanClass} rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400`}
          >
            <KpiCard
              label={kpi.label}
              value={kpi.value}
              exponent={primaryExponent}
              unit={primaryCurrency}
              hint={kpi.hint}
              delta={kpi.delta}
              tone={kpi.tone}
              icon={kpi.icon}
              spark={kpi.spark}
              sparkWide={kpi.sparkWide}
            />
          </Link>
        ))}
        {/* Row 2 Left: TasksStrip(2) */}
        {hasTasks && (
          <div className="block xl:col-span-2 sm:col-span-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400">
            <TasksStrip
              metrics={metrics}
              primaryCurrency={primaryCurrency}
              exponentFor={exponentFor}
            />
          </div>
        )}
        {/* Row 2 Right: Net Income(2) */}
        <Link
          key={kpis[3].label}
          to={kpis[3].to}
          className={`block ${kpis[3].spanClass} rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400`}
        >
          <KpiCard
            label={kpis[3].label}
            value={kpis[3].value}
            exponent={primaryExponent}
            unit={primaryCurrency}
            hint={kpis[3].hint}
            delta={kpis[3].delta}
            tone={kpis[3].tone}
            icon={kpis[3].icon}
            spark={kpis[3].spark}
            sparkWide={kpis[3].sparkWide}
          />
        </Link>
      </div>

      {/* Onboarding Card for empty state */}
      {accounts.length === 0 && (
        <OnboardingCard
          accountsCount={accounts.length}
          entriesCount={entries.length}
          invoicesCount={invoices.length}
          visible={visible}
        />
      )}

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Cash Flow Chart + Recent Activity */}
        <div className="lg:col-span-8 space-y-6">
          {/* Cash Flow Chart */}
          <Suspense
            fallback={
              <div className="bg-surface-alt rounded-lg p-4 animate-pulse" aria-hidden="true">
                <div className="h-8 w-1/3 mb-4 rounded bg-surface-hover" />
                <div className="h-56 w-full rounded bg-surface-hover" />
              </div>
            }
          >
            <CashFlowChart
              data={metrics.monthly}
              exponent={primaryExponent}
              currency={primaryCurrency}
            />
          </Suspense>

          {/* Recent Activity Panels */}
          {entries.length > 0 || invoices.length > 0 ? (
            <RecentPanels
              entries={entries.slice(0, 5).map(e => ({
                id: e.id,
                description: e.description ?? null,
                date: e.date,
                status: e.status as Parameters<typeof entryStatusLabel>[0],
              }))}
              invoices={invoices.slice(0, 5).map(inv => ({
                id: inv.id,
                customer_name: inv.buyerName ?? null,
                number: inv.number,
                total_minor: inv.net_invoice_minor,
                currency: inv.currency,
                status: inv.status as Parameters<typeof invoiceStatusLabel>[0],
                due_date: inv.due_date,
              }))}
              exponentFor={exponentFor}
              onOpenInvoice={openInvoice}
              todayISO={todayISO}
            />
          ) : (
            <DashboardEmptyStates.noEntries />
          )}
        </div>

        {/* Right Column: Expenses by Category + Cash Accounts */}
        <div className="lg:col-span-4 space-y-6">
          {metrics.expensesByCategory.length > 0 ? (
            <ExpensesByCategory
              metrics={metrics}
              exponent={primaryExponent}
              currency={primaryCurrency}
            />
          ) : (
            <DashboardEmptyStates.noExpenses />
          )}
          {/* Cash Accounts Mini List */}
          {accounts.length > 0 ? (
            <CashAccountsMiniList
              accounts={metrics.cashAccounts}
              exponentFor={exponentFor}
              primaryCurrency={primaryCurrency}
            />
          ) : (
            <DashboardEmptyStates.noAccounts />
          )}
        </div>
      </div>
    </section>
  );
}

/** Mirrors router MODULE_GATES (nav-visibility only, D-038). */
const GATES: Record<string, string[]> = {
  '/new': ['journal', 'ledger'],
  '/invoices/new': ['invoicing', 'sales'],
  '/trial': ['trial_balance', 'financial_reports'],
};
