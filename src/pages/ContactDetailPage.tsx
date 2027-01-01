import { useEffect, useState } from 'react';
import { ArrowRightIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Contact } from '@/types';
import { useInvoiceStore } from '@/stores/invoiceStore';
import { Button } from '@/components/ui/button';
import MoneyText from '@/components/ui/MoneyText';
import DateText from '@/components/ui/DateText';
import StatusBadge from '@/components/ui/StatusBadge';
import EmptyState from '@/components/ui/EmptyState';
import { contactTypeLabel, invoiceStatusLabel, invoiceStatusTone } from '@/lib/statusLabels';

const TABS = ['نمای کلی', 'فاکتورها', 'تراکنش‌ها', 'صورت‌حساب', 'پیوست‌ها', 'یادداشت‌ها'] as const;
type Tab = (typeof TABS)[number];

interface Props {
  contact: Contact;
}

export default function ContactDetailPage({ contact }: Props) {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('نمای کلی');
  const invoices = useInvoiceStore(s => s.invoices);
  const loadInvoices = useInvoiceStore(s => s.loadAll);

  useEffect(() => {
    void loadInvoices();
  }, [loadInvoices]);

  const contactInvoices = invoices.filter(inv => inv.buyerName === contact.name);

  const panelStyle = {
    background: 'var(--color-surface)',
    borderColor: 'var(--color-border)',
  } as const;

  return (
    <div className="w-full max-w-4xl">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => navigate('/contacts')}
        className="mb-4"
      >
        <ArrowRightIcon className="size-4" />
        بازگشت
      </Button>
      <h2 className="mb-4 text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        {contact.name}
      </h2>

      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="بخش‌های مخاطب">
        {TABS.map(t => (
          <Button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            variant={tab === t ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTab(t)}
          >
            {t}
          </Button>
        ))}
      </div>

      <div className="rounded-lg border p-6" style={panelStyle}>
        {tab === 'نمای کلی' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="font-medium">ایمیل: </span>
              <span dir="ltr">{contact.email || '—'}</span>
            </div>
            <div>
              <span className="font-medium">تلفن: </span>
              <span dir="ltr">{contact.phone || '—'}</span>
            </div>
            <div>
              <span className="font-medium">نوع: </span>
              {contactTypeLabel(contact.type)}
            </div>
            <div>
              <span className="font-medium">نشانی: </span>
              {contact.address || '—'}
            </div>
            <div>
              <span className="font-medium">مبلغ دریافتنی: </span>
              <MoneyText minor={contact.receivable_balance_minor} exponent={0} />
            </div>
            <div>
              <span className="font-medium">مبلغ پرداختنی: </span>
              <MoneyText minor={contact.payable_balance_minor} exponent={0} />
            </div>
          </div>
        )}

        {tab === 'فاکتورها' &&
          (contactInvoices.length === 0 ? (
            <EmptyState
              title="فاکتوری یافت نشد"
              description="برای این مخاطب هنوز فاکتوری ثبت نشده است."
            />
          ) : (
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr style={{ background: 'var(--color-surface-hover)' }}>
                  <th className="p-2 text-start font-medium">شماره</th>
                  <th className="p-2 text-start font-medium">تاریخ</th>
                  <th className="p-2 text-start font-medium">مبلغ</th>
                  <th className="p-2 text-start font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {contactInvoices.map(inv => (
                  <tr key={inv.id}>
                    <td className="p-2" style={{ borderColor: 'var(--color-border)' }}>
                      <span dir="ltr">{inv.number}</span>
                    </td>
                    <td className="p-2">
                      <DateText value={inv.date} />
                    </td>
                    <td className="p-2">
                      <MoneyText
                        minor={inv.net_invoice_minor}
                        exponent={inv.currency === 'IRR' ? 0 : 2}
                        unit={inv.currency}
                      />
                    </td>
                    <td className="p-2">
                      <StatusBadge tone={invoiceStatusTone(inv.status)}>
                        {invoiceStatusLabel(inv.status)}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}

        {tab === 'تراکنش‌ها' && (
          <EmptyState
            title="تراکنشی یافت نشد"
            description="تراکنش مرتبطی برای این مخاطب ثبت نشده است."
          />
        )}
        {tab === 'صورت‌حساب' && (
          <EmptyState
            title="صورت‌حسابی موجود نیست"
            description="صورت‌حساب این مخاطب هنوز تهیه نشده است."
          />
        )}
        {tab === 'پیوست‌ها' && (
          <EmptyState title="پیوستی یافت نشد" description="فایلی برای این مخاطب پیوست نشده است." />
        )}
        {tab === 'یادداشت‌ها' && <p>{contact.notes || 'یادداشتی برای این مخاطب ثبت نشده است.'}</p>}
      </div>
    </div>
  );
}
