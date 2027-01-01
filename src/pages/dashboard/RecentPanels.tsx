import { Link } from 'react-router-dom';
import MoneyText from '@/components/ui/MoneyText';
import DateText from '@/components/ui/DateText';
import StatusBadge from '@/components/ui/StatusBadge';
import {
  entryStatusLabel,
  entryStatusTone,
  invoiceStatusLabel,
  invoiceStatusTone,
} from '@/lib/statusLabels';

type EntryStatus = Parameters<typeof entryStatusLabel>[0];
type InvoiceStatus = Parameters<typeof invoiceStatusLabel>[0];

export interface RecentEntry {
  id: string | number;
  description?: string | null;
  date: string;
  status: EntryStatus;
}

export interface RecentInvoice {
  id: string | number;
  customer_name?: string | null;
  number: string;
  total_minor: number;
  currency: string;
  status: InvoiceStatus;
  due_date?: string;
}

/** Recent entries + invoices panels (rows drill into their lists/editors). */
export default function RecentPanels({
  entries,
  invoices,
  exponentFor,
  onOpenInvoice,
  todayISO,
}: {
  entries: RecentEntry[];
  invoices: RecentInvoice[];
  exponentFor: (currency: string) => number;
  onOpenInvoice: (invoice: RecentInvoice) => void;
  todayISO: string;
}) {
  return (
    <div className="mb-6 grid gap-6 lg:grid-cols-2">
      <div className="rounded-lg p-4 bg-surface-alt">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-text-primary">آخرین اسناد</h3>
          <Link to="/entries" className="text-sm text-primary-500">
            مشاهده همه
          </Link>
        </div>
        {entries.length === 0 ? (
          <p className="py-6 text-center text-sm text-text-secondary">هنوز سندی ثبت نشده است</p>
        ) : (
          <ul className="divide-y divide-border">
            {entries.map(entry => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 flex-1">
                  <Link
                    to="/entries"
                    className="block truncate text-sm text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                  >
                    {entry.description || 'بدون شرح'}
                  </Link>
                  <span className="block text-xs text-text-secondary">
                    <DateText value={entry.date} />
                  </span>
                </span>
                <StatusBadge tone={entryStatusTone(entry.status)}>
                  {entryStatusLabel(entry.status)}
                </StatusBadge>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-lg p-4 bg-surface-alt">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-text-primary">فاکتورهای اخیر</h3>
          <Link to="/invoices" className="text-sm text-primary-500">
            مشاهده همه
          </Link>
        </div>
        {invoices.length === 0 ? (
          <p className="py-6 text-center text-sm text-text-secondary">هنوز فاکتوری ثبت نشده است</p>
        ) : (
          <ul className="divide-y divide-border">
            {invoices.map(invoice => (
              <li key={invoice.id} className="py-2.5">
                <button
                  type="button"
                  onClick={() => onOpenInvoice(invoice)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-text-primary">
                      {invoice.customer_name || 'بدون مشتری'}
                    </span>
                    <span className="block text-xs text-text-secondary">
                      <span dir="ltr" className="font-mono">
                        {invoice.number}
                      </span>
                      {' · '}
                      <MoneyText
                        minor={invoice.total_minor}
                        exponent={exponentFor(invoice.currency)}
                      />
                    </span>
                  </span>
                  <StatusBadge
                    tone={
                      invoice.status === 'sent' && invoice.due_date && invoice.due_date < todayISO
                        ? 'danger'
                        : invoiceStatusTone(invoice.status)
                    }
                  >
                    {invoice.status === 'sent' && invoice.due_date && invoice.due_date < todayISO
                      ? 'سررسید گذشته'
                      : invoiceStatusLabel(invoice.status)}
                  </StatusBadge>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
