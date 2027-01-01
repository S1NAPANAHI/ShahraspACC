import type { Invoice, InvoiceLine } from '@/types';
import { useEffect, useState } from 'react';
import { useProfileStore } from '@/stores/profileStore';
import { getSetting } from '@/lib/ipc/setting';
import type { CanonicalUnit } from '@/lib/currency';
import constants from './invoiceConstants';
import { Button } from '@/components/ui/button';

interface Props {
  invoice: Invoice;
  lines: InvoiceLine[];
  currency: string;
  exponent: number;
  onClose: () => void;
  onEdit?: () => void;
  onPrint: () => void;
  onPDF: () => void;
  onAllocate: () => void;
}

const muted = { color: constants.MUTED } as const;
const dividerStyle = { borderColor: constants.SECTION_DIVIDER } as const;

export default function InvoicePreview({
  invoice,
  lines,
  currency,
  onClose,
  onEdit,
  onPrint,
  onPDF,
  onAllocate,
}: Props) {
  const profile = useProfileStore(s => s.profile);
  const status = constants.statusFor(invoice.status);

  const [canonical, setCanonical] = useState<CanonicalUnit>('RIAL');
  useEffect(() => {
    if (!profile) return;
    getSetting('currency-display:canonical', profile.id).then(row => {
      const val = row?.value === 'TOMAN' ? 'TOMAN' : 'RIAL';
      setCanonical(val);
    });
  }, [profile]);

  const money = (minor: number): string => constants.money(minor, canonical);

  return (
    <div
      className="w-full max-w-3xl mx-auto rounded-xl p-8"
      style={{ background: constants.CARD_BG, borderRadius: constants.CARD_RADIUS }}
    >
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: constants.TEXT }}>
            فاکتور
          </h1>
          <p className="mt-1" style={muted}>
            <span dir="ltr">{invoice.number}</span>
          </p>
        </div>
        <div className="text-end">
          <p className="text-sm" style={muted}>
            تاریخ: {invoice.date}
          </p>
          <p className="text-sm" style={muted}>
            سررسید: {invoice.due_date || '—'}
          </p>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: '700',
              background: status.bg,
              color: status.text,
              padding: '4px 10px',
              borderRadius: '8px',
              marginTop: '6px',
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: status.text,
                display: 'inline-block',
              }}
            />
            {status.label}
          </div>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              style={{
                background: 'transparent',
                color: '#F59E0B',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '14px',
                fontWeight: '700',
                border: '1px solid rgba(245,158,11,0.45)',
                cursor: 'pointer',
                marginTop: '10px',
              }}
            >
              ویرایش فاکتور
            </button>
          )}
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-8">
        <div>
          <h3 className="mb-2 text-sm font-semibold" style={{ color: constants.TEXT }}>
            فروشنده
          </h3>
          <p className="font-medium">{profile?.business_name ?? 'نام کسب‌وکار'}</p>
        </div>
        <div className="text-end">
          <h3 className="mb-2 text-sm font-semibold" style={{ color: constants.TEXT }}>
            خریدار
          </h3>
          <p className="font-medium">{invoice.buyerName}</p>
          {invoice.buyerAddress && (
            <p className="whitespace-pre-line text-sm" style={muted}>
              {invoice.buyerAddress}
            </p>
          )}
          {invoice.buyerDescription && (
            <p className="whitespace-pre-line text-sm" style={muted}>
              {invoice.buyerDescription}
            </p>
          )}
        </div>
      </div>

      <table className="mb-8 w-full border-collapse text-sm" style={dividerStyle}>
        <thead>
          <tr style={{ background: constants.HOVER }}>
            <th className="p-3 text-start font-medium">شرح</th>
            <th className="p-3 text-end font-medium">تعداد</th>
            <th className="p-3 text-end font-medium">قیمت واحد</th>
            <th className="p-3 text-center font-medium">تخفیف ٪</th>
            <th className="p-3 text-center font-medium">مالیات ٪</th>
            <th className="p-3 text-end font-medium">مبلغ</th>
          </tr>
        </thead>
        <tbody>
          {lines.map(line => (
            <tr key={line.id} className="border-t" style={dividerStyle}>
              <td className="p-3">{line.description}</td>
              <td className="p-3 text-end">{line.quantity}</td>
              <td className="p-3 text-end font-mono">
                <span dir="ltr" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {line.unit_price_minor}
                </span>{' '}
                {currency}
              </td>
              <td className="p-3 text-center">{line.discount_rate}٪</td>
              <td className="p-3 text-center">{line.tax_rate}٪</td>
              <td
                className="p-3 text-end font-medium"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {money(line.line_total_minor)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mb-8 flex justify-end">
        <div className="w-72 space-y-2 text-sm">
          <div className="flex justify-between">
            <span style={muted}>جمع جزء</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: constants.TEXT }}>
              {money(invoice.subtotal_minor)}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={muted}>تخفیف</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: constants.TEXT }}>
              {money(invoice.discount_total_minor)}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={muted}>مالیات</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: constants.TEXT }}>
              {money(invoice.tax_total_minor)}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={muted}>حمل و غیره</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: constants.TEXT }}>
              {money(invoice.freightChargesMinor)}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={muted}>مبلغ این فاکتور</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: constants.TEXT }}>
              {money(invoice.net_invoice_minor)}
            </span>
          </div>
          <div className="flex justify-between" style={muted}>
            <span style={muted}>مانده قبلی</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: constants.TEXT }}>
              {money(invoice.previousBalanceMinor)}
            </span>
          </div>
          <div className="flex justify-between" style={muted}>
            <span style={muted}>مبلغ پرداختی / علی‌الحساب</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: constants.TEXT }}>
              {money(invoice.paidAdvanceMinor)}
            </span>
          </div>
          <div
            className="flex justify-between border-t pt-2 text-lg font-semibold"
            style={dividerStyle}
          >
            <span>کل قابل پرداخت</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: constants.TEXT }}>
              {money(invoice.total_payable_minor)}
            </span>
          </div>
          <div className="flex justify-between" style={muted}>
            <span>پرداخت‌شده</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: constants.TEXT }}>
              {money(invoice.amount_paid_minor)}
            </span>
          </div>
          <div className="flex justify-between font-semibold">
            <span>مانده قابل پرداخت</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: constants.TEXT }}>
              {money(invoice.amount_due_minor)}
            </span>
          </div>
        </div>
      </div>

      {invoice.notes && (
        <div className="border-t pt-4" style={dividerStyle}>
          <h3 className="mb-2 text-sm font-semibold" style={{ color: constants.TEXT }}>
            یادداشت‌ها
          </h3>
          <p className="whitespace-pre-line" style={muted}>
            {invoice.notes}
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-end gap-3 border-t pt-4" style={dividerStyle}>
        <Button type="button" variant="outline" onClick={onClose}>
          بستن
        </Button>
        <Button type="button" variant="outline" onClick={onPrint}>
          چاپ
        </Button>
        <Button type="button" variant="outline" onClick={onPDF}>
          ذخیره PDF
        </Button>
        <Button type="button" onClick={onAllocate}>
          تخصیص پرداخت
        </Button>
      </div>
    </div>
  );
}
