import {
  createHashRouter,
  RouterProvider,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { useAccountsStore } from './stores/accountsStore';
import { useEntriesStore } from './stores/entriesStore';

import { useProfileStore } from './stores/profileStore';
import { avatarStorage } from '@/lib/ipc/onboarding-auth';
import { useInvoiceStore } from './stores/invoiceStore';
import NewEntry from './NewEntry';
import OpeningBalancesPage from './pages/OpeningBalancesPage';
import DocumentsPage from './pages/DocumentsPage';
import TrialBalancePage from './pages/TrialBalancePage';
import ArApAgingPage from './pages/ArApAgingPage';
import CashFlowPage from './pages/CashFlowPage';
import ProfitLossPage from './pages/ProfitLossPage';
import BalanceSheetPage from './pages/BalanceSheetPage';
import GeneralLedgerPage from './pages/GeneralLedgerPage';
import Entries from './Entries';
import { useContactStore } from './stores/contactStore';
import ContactListPage from './pages/ContactListPage';
import ContactEditorPage from './pages/ContactEditorPage';
import ContactDetailPage from './pages/ContactDetailPage';
import InvoiceEditorPage from './pages/InvoiceEditorPage';
import InvoiceListPage from './pages/InvoiceListPage';
import ExpenseListPage from './pages/ExpenseListPage';
import ExpenseEditorPage from './pages/ExpenseEditorPage';
import ChequeListPage from './pages/ChequeListPage';
import FiscalPeriodsPage from './pages/FiscalPeriodsPage';
import ChequeEditorPage from './pages/ChequeEditorPage';
import ProductListPage from './pages/ProductListPage';
import ProductEditorPage from './pages/ProductEditorPage';
import AccountEditorPage from './pages/AccountEditorPage';
import ChartOfAccountsPage from './pages/ChartOfAccountsPage';
import DashboardPage from './pages/DashboardPage';
import CalendarPage from './pages/CalendarPage';
import ProfilePage from './pages/ProfilePage';
import { WorkspaceToasts } from './components/ui/WorkspaceToasts';
import { AppShell } from './components/shell/AppShell';
import { defaultNavItems } from './components/shell/Sidebar';
import ProfileAvatar from './onboarding/components/ProfileAvatar';
import { COA_TEMPLATES } from './onboarding/constants/createProfile';

/** Backend module names (from coa_template) required to show each nav route. Empty = always visible. */
const MODULE_GATES: Record<string, string[]> = {
  '/': [],
  '/profile': [],
  '/chart-of-accounts': ['chart_of_accounts'],
  '/new': ['entries'],
  '/entries': ['entries'],
  '/trial': ['trial'],
  '/profit-loss': ['profit_loss'],
  '/balance-sheet': ['balance_sheet'],
  '/general-ledger': ['general_ledger'],
  '/ar-ap-aging': ['ar_ap_aging'],
  '/cash-flow': ['cash_flow'],
  '/invoices': ['invoices'],
  '/documents': ['documents'],
  '/contacts': ['contacts'],
  '/expenses': ['expenses'],
  '/expenses/new': ['expenses'],
  '/expenses/:id/view': ['expenses'],
  '/expenses/:id/edit': ['expenses'],
  '/cheques': ['cheques'],
  '/cheques/new': ['cheques'],
  '/cheques/:id/view': ['cheques'],
  '/cheques/:id/edit': ['cheques'],
  '/fiscal-periods': ['fiscal_periods'],
  '/products': ['products'],
  '/calendar': ['calendar'],
  '/accounts/new': ['chart_of_accounts'],
  '/accounts/:id/view': ['chart_of_accounts'],
  '/accounts/:id/edit': ['chart_of_accounts'],
};

function isNavItemVisible(to: string, modules: string[]): boolean {
  const required = MODULE_GATES[to];
  if (!required || required.length === 0) return true;
  return required.some(m => modules.includes(m));
}

function Layout() {
  const loadAccounts = useAccountsStore(s => s.load);
  const loadInvoices = useInvoiceStore(s => s.loadAll);
  const invoices = useInvoiceStore(s => s.invoices);
  const profile = useProfileStore(s => s.profile);
  const clearProfile = useProfileStore(s => s.clearProfile);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (profile?.id) {
      const persisted = avatarStorage.get(profile.id);
      setAvatarUrl(persisted ?? profile.avatar_url ?? undefined);
    }
  }, [profile?.id, profile?.avatar_url]);

  const handleLogout = useCallback(() => {
    if (profile?.id) avatarStorage.clear(profile.id);
    localStorage.removeItem('dev_mode');
    localStorage.removeItem('user_token');
    localStorage.removeItem('last_profile_id');
    clearProfile();
    navigate('/');
  }, [profile?.id, clearProfile, navigate]);

  const modules = profile?.modules || [];
  const openInvoiceCount = invoices.filter(i => i.status === 'draft' || i.status === 'sent').length;
  const visibleNavItems = defaultNavItems
    .filter(item => isNavItemVisible(item.to, modules))
    .map(item =>
      item.to === '/invoices' && openInvoiceCount > 0 ? { ...item, badge: openInvoiceCount } : item
    );

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);
  useEffect(() => {
    void loadInvoices();
  }, [loadInvoices]);
  useEffect(() => {
    const labelByPath: Record<string, string> = {
      '/': 'خانه',
      '/profile': 'پروفایل',
      '/accounts': 'حساب‌ها',
      '/chart-of-accounts': 'نمایه حساب‌ها',
      '/new': 'ثبت سند',
      '/entries': 'اسناد',
      '/trial': 'تراز آزمایشی',
      '/profit-loss': 'سود و زیان',
      '/balance-sheet': 'ترازنامه',
      '/general-ledger': 'دفتر کل',
      '/ar-ap-aging': 'ساختار بدهی/دریافتنی',
      '/cash-flow': 'جریان نقدی',
      '/invoices': 'فاکتورها',
      '/expenses': 'مصروفات',
      '/cheques': 'چک‌ها',
      '/products': 'محصولات و خدمات',
      '/calendar': 'تقویم',
      '/contacts': 'طرف حساب‌ها',
      '/fiscal-periods': 'دوره‌های مالی',
    };
    const exact = labelByPath[location.pathname];
    const prefix = exact
      ? undefined
      : Object.entries(labelByPath).find(
          ([path]) => path !== '/' && location.pathname.startsWith(`${path}/`)
        )?.[1];
    document.title = `SHAHRASP — ${exact ?? prefix ?? 'خانه'}`;
  }, [location.pathname]);

  const templateLabel = profile?.is_dev_mode
    ? 'توسعه‌دهنده'
    : (COA_TEMPLATES.find(t => t.id === profile?.coa_template)?.label ?? 'استاندارد');
  const userMeta = profile ? `نام کاربری ${profile.username} · قالب ${templateLabel}` : '';

  return (
    <WorkspaceToasts>
      <AppShell
        brandName={profile?.business_name || undefined}
        userName={profile?.business_name || 'کاربر'}
        userAvatar={
          avatarUrl ? (
            <img
              src={avatarUrl}
              alt="آواتار"
              className="h-9 w-9 shrink-0 rounded-full object-cover border border-white/10"
            />
          ) : (
            <ProfileAvatar
              coaTemplate={profile?.coa_template}
              isDevMode={profile?.is_dev_mode}
              iconSize={20}
              className="h-9 w-9 shrink-0"
            />
          )
        }
        onLogout={handleLogout}
        userMeta={userMeta}
        navItems={visibleNavItems}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebarCollapsed={() => setSidebarCollapsed(v => !v)}
      >
        <Outlet />
      </AppShell>
    </WorkspaceToasts>
  );
}

function EntriesPage() {
  const load = useEntriesStore(s => s.load);
  useEffect(() => {
    void load();
  }, [load]);
  const entries = useEntriesStore(s => s.entries);
  const loading = useEntriesStore(s => s.loading);
  const error = useEntriesStore(s => s.error);
  return (
    <Entries entries={entries} loading={loading} error={error} onChanged={() => void load()} />
  );
}

function NewEntryPage() {
  const accounts = useAccountsStore(s => s.accounts);
  const loadAccounts = useAccountsStore(s => s.load);
  const navigate = useNavigate();
  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);
  return (
    <NewEntry
      accounts={accounts.map(a => ({ id: a.id, code: a.code, name: a.name }))}
      onPosted={() => {
        void loadAccounts();
        navigate('/entries');
      }}
      onCancel={() => navigate('/')}
    />
  );
}

function ContactDetailRoute() {
  const { currentContact, loadOne } = useContactStore();
  const { id } = useParams<{ id: string }>();
  useEffect(() => {
    if (id) void loadOne(id);
  }, [id, loadOne]);
  if (!currentContact) return <p>Loading…</p>;
  return <ContactDetailPage contact={currentContact} />;
}

function ContactsPage() {
  return <ContactListPage />;
}

export const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'calendar', element: <CalendarPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: 'accounts/new', element: <AccountEditorPage /> },
      { path: 'accounts/:id/view', element: <AccountEditorPage /> },
      { path: 'accounts/:id/edit', element: <AccountEditorPage /> },
      { path: 'chart-of-accounts', element: <ChartOfAccountsPage /> },
      { path: 'entries', element: <EntriesPage /> },
      { path: 'new', element: <NewEntryPage /> },
      { path: 'opening-balances', element: <OpeningBalancesPage /> },
      { path: 'trial', element: <TrialBalancePage /> },
      { path: 'profit-loss', element: <ProfitLossPage /> },
      { path: 'balance-sheet', element: <BalanceSheetPage /> },
      { path: 'general-ledger', element: <GeneralLedgerPage /> },
      { path: 'ar-ap-aging', element: <ArApAgingPage /> },
      { path: 'cash-flow', element: <CashFlowPage /> },
      { path: 'documents', element: <DocumentsPage /> },
      { path: 'contacts', element: <ContactsPage /> },
      { path: 'contacts/new', element: <ContactEditorPage /> },
      { path: 'contacts/:id/edit', element: <ContactEditorPage /> },
      { path: 'contacts/:id/view', element: <ContactEditorPage /> },
      { path: 'contacts/:id', element: <ContactDetailRoute /> },
      { path: 'invoices', element: <InvoicesPage /> },
      { path: 'invoices/new', element: <InvoiceEditorPage /> },
      { path: 'invoices/:id/edit', element: <InvoiceEditorPage /> },
      { path: 'invoices/:id/view', element: <InvoiceEditorPage /> },
      { path: 'invoices/:id/print', element: <InvoiceEditorPage /> },
      { path: 'expenses', element: <ExpensesPage /> },
      { path: 'expenses/new', element: <ExpenseEditorPage /> },
      { path: 'expenses/:id/view', element: <ExpenseEditorPage /> },
      { path: 'expenses/:id/edit', element: <ExpenseEditorPage /> },
      { path: 'cheques', element: <ChequesPage /> },
      { path: 'cheques/new', element: <ChequeEditorPage /> },
      { path: 'cheques/:id/view', element: <ChequeEditorPage /> },
      { path: 'cheques/:id/edit', element: <ChequeEditorPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'products/new', element: <ProductEditorPage /> },
      { path: 'products/:id/edit', element: <ProductEditorPage /> },
      { path: 'products/:id/view', element: <ProductEditorPage /> },
      { path: 'fiscal-periods', element: <FiscalPeriodsPage /> },
    ],
  },
]);

function InvoicesPage() {
  return <InvoiceListPage />;
}

function ChequesPage() {
  return <ChequeListPage />;
}

function ExpensesPage() {
  return <ExpenseListPage />;
}

function ProductsPage() {
  return <ProductListPage />;
}

export function AppRouter() {
  return <RouterProvider router={router} />;
}
