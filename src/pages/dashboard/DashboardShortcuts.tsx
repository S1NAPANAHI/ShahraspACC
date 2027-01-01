export const SHORTCUTS = {
  newEntry: { key: 'n', label: 'ثبت سند جدید', to: '/new' },
  newInvoice: { key: 'i', label: 'فاکتور جدید', to: '/invoices/new' },
  newExpense: { key: 'e', label: 'مصروف جدید', to: '/expenses/new' },
  search: { key: 'k', label: 'جستجو', meta: true },
} as const;

export function handleDashboardShortcuts(e: KeyboardEvent, visible: (path: string) => boolean) {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
    return;
  }

  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    return;
  }

  switch (e.key.toLowerCase()) {
    case SHORTCUTS.newEntry.key:
      if (visible('/new')) window.location.href = `#${SHORTCUTS.newEntry.to}`;
      break;
    case SHORTCUTS.newInvoice.key:
      if (visible('/invoices/new')) window.location.href = `#${SHORTCUTS.newInvoice.to}`;
      break;
    case SHORTCUTS.newExpense.key:
      window.location.href = `#${SHORTCUTS.newExpense.to}`;
      break;
  }
}
