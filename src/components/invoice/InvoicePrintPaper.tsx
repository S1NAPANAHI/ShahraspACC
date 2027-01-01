import constants from './invoiceConstants';
import { toPersianDigits } from '@/lib/formatMoney';
import { toPersianWords } from '@/lib/persianNumberToWords';
import { formatJalali } from '@/components/ui/jalali';
import { unitSymbol } from '@/lib/currency';

const pd = (value: any) => (value == null || value === '' ? '' : toPersianDigits(String(value)));

const CANONICAL: 'RIAL' | 'TOMAN' = 'RIAL';

const money = (minor: number) => constants.printMoney(minor);

const fmtDate = (iso: any) => {
  if (iso == null) return '';
  const s = String(iso);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return formatJalali(new Date(s));
  return pd(s);
};

const labelStyle = {
  fontWeight: '700' as const,
  flexShrink: 0 as const,
  whiteSpace: 'nowrap' as const,
};

const UNDERLINE_FIELD = {
  flex: 1 as const,
  minHeight: '22px',
  padding: '2px 6px',
  borderBottom: '1px solid #444',
} as const;

const MONEY_CELL = {
  whiteSpace: 'nowrap' as const,
  fontVariantNumeric: 'tabular-nums' as const,
  fontSize: '10.5px' as const,
  padding: '6px 4px',
  textAlign: 'center' as const,
} as const;

interface PaperProps {
  invoice: any;
  lines: any[];
}

export default function InvoicePrintPaper({ invoice, lines }: PaperProps) {
  const gross = lines.reduce((sum, l) => sum + (l.quantity ?? 1) * (l.unit_price_minor ?? 0), 0);
  const discount = lines.reduce(
    (sum, l) =>
      sum +
      Math.round((l.quantity ?? 1) * (l.unit_price_minor ?? 0) * ((l.discount_rate ?? 0) / 100)),
    0
  );
  const tax = lines.reduce((sum, l) => {
    const rowGross = (l.quantity ?? 1) * (l.unit_price_minor ?? 0);
    const rowDisc = Math.round(rowGross * ((l.discount_rate ?? 0) / 100));
    return sum + Math.round((rowGross - rowDisc) * ((l.tax_rate ?? 0) / 100));
  }, 0);
  const cartons = lines.reduce((sum, l) => sum + (l.cartons ?? 0), 0);
  const freight = invoice.freightChargesMinor ?? 0;
  const prevBalance = invoice.previousBalanceMinor ?? 0;
  const paidAdvance = invoice.paidAdvanceMinor ?? 0;
  const netInvoice = gross - discount + tax + freight;
  const totalPayable = prevBalance + netInvoice - paidAdvance;
  const amountWords = toPersianWords(totalPayable) + ' ' + unitSymbol(CANONICAL);

  const MAX_FILLER = 6;
  const fillerCount = Math.max(0, MAX_FILLER - lines.length);

  return (
    <div
      className="ipp-sheet"
      style={{ margin: '0 auto', boxShadow: '0 20px 60px -15px rgba(0,0,0,0.5)' }}
    >
      {/* Header */}
      <div style={{ border: '1.5px solid #000', padding: '6px 8px', marginBottom: '10px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            gap: '8px',
            alignItems: 'baseline',
          }}
        >
          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '4px',
                justifyContent: 'flex-end',
              }}
            >
              <span style={{ fontSize: '9px', color: '#333' }}>شماره فاکتور:</span>
              <span style={{ fontWeight: '700', fontSize: '11px' }}>{pd(invoice.number)}</span>
            </div>
            <div style={{ fontSize: '9px', color: '#333', marginTop: '2px' }}>
              <span style={{ fontWeight: '700' }}>کد صندوق:</span> {pd(invoice.posCode)}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: '700', fontSize: '17px', marginBottom: '2px' }}>
              فاکتور فروش
            </div>
            <div style={{ fontSize: '10px', fontWeight: '700' }}>فروشنده: {pd(invoice.seller)}</div>
          </div>
          <div style={{ textAlign: 'left', fontSize: '9px' }}>
            <div>شماره: {pd(invoice.secondaryRef)}</div>
            <div>تاریخ: {fmtDate(invoice.date)}</div>
            <div>ساعت بارگیری: {pd(invoice.dispatchTime)}</div>
          </div>
        </div>
      </div>

      {/* Buyer */}
      <div
        style={{
          border: '1.5px solid #000',
          padding: '8px',
          marginBottom: '10px',
          fontSize: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '8px' }}>
          <span style={{ ...labelStyle }}>خریدار:</span>
          <div style={{ ...UNDERLINE_FIELD }}>{pd(invoice.buyerName)}</div>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '8px',
            marginBottom: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
            <span style={{ ...labelStyle }}>تلفن:</span>
            <div style={{ ...UNDERLINE_FIELD }}>{pd(invoice.buyerPhone)}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
            <span style={{ ...labelStyle }}>همراه:</span>
            <div style={{ ...UNDERLINE_FIELD }}>{pd(invoice.buyerMobile)}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
            <span style={{ ...labelStyle }}>شماره عطف:</span>
            <div style={{ ...UNDERLINE_FIELD }}>{pd(invoice.secondaryRef)}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '8px' }}>
          <span style={{ ...labelStyle }}>آدرس:</span>
          <div style={{ ...UNDERLINE_FIELD }}>{pd(invoice.buyerAddress)}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
          <span style={{ ...labelStyle }}>شرح:</span>
          <div style={{ ...UNDERLINE_FIELD }}>{pd(invoice.buyerDescription)}</div>
        </div>
      </div>

      {/* Items table */}
      <table style={{ marginBottom: '10px', fontSize: '11px' }}>
        <thead>
          <tr style={{ background: '#f1f5f9', color: '#000', fontWeight: '700' }}>
            <th style={{ padding: '4px 2px', textAlign: 'center', width: '4.5%' }}>ردیف</th>
            <th style={{ padding: '4px 2px', textAlign: 'right', width: '28%' }}>
              کد و مشخصات کالا
            </th>
            <th style={{ padding: '4px 2px', textAlign: 'center', width: '6.5%' }}>کارتن</th>
            <th style={{ padding: '4px 2px', textAlign: 'center', width: '7.5%' }}>تعداد/مقدار</th>
            <th style={{ padding: '4px 2px', textAlign: 'center', width: '7.5%' }}>واحد</th>
            <th style={{ padding: '4px 2px', textAlign: 'center', width: '15.5%' }}>
              قیمت واحد (ریال)
            </th>
            <th style={{ padding: '4px 2px', textAlign: 'center', width: '16%' }}>جمع (ریال)</th>
            <th style={{ padding: '4px 2px', textAlign: 'center', width: '6.5%' }}>درصد افزوده</th>
            <th style={{ padding: '4px 2px', textAlign: 'center', width: '6.5%' }}>درصد تخفیف</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => {
            const qty = line.quantity ?? 1;
            const price = line.unit_price_minor ?? 0;
            const rowGross = qty * price;
            const rowDisc = Math.round(rowGross * ((line.discount_rate ?? 0) / 100));
            const rowNet = rowGross - rowDisc;
            const rowVat = Math.round(rowNet * ((line.tax_rate ?? 0) / 100));
            const rowTotal = rowNet + rowVat;
            return (
              <tr key={line.id} style={{ borderBottom: '1px solid #111827', fontWeight: '500' }}>
                <td style={{ padding: '6px 2px', textAlign: 'center' }}>{pd(index + 1)}</td>
                <td style={{ padding: '6px 2px', textAlign: 'right' }}>{pd(line.description)}</td>
                <td style={{ padding: '6px 2px', textAlign: 'center' }}>{pd(line.cartons ?? 0)}</td>
                <td style={{ padding: '6px 2px', textAlign: 'center' }}>{pd(qty)}</td>
                <td
                  style={{
                    padding: '6px 2px',
                    textAlign: 'center',
                    color: line.unit ? '#000' : '#666',
                  }}
                >
                  {line.unit || ''}
                </td>
                <td style={{ ...MONEY_CELL }}>{money(price)}</td>
                <td style={{ ...MONEY_CELL, fontWeight: '700' }}>{money(rowTotal)}</td>
                <td style={{ ...MONEY_CELL }}>{pd(line.tax_rate ?? 0)}٪</td>
                <td style={{ ...MONEY_CELL }}>{pd(line.discount_rate ?? 0)}٪</td>
              </tr>
            );
          })}
          {Array.from({ length: fillerCount }).map((_, i) => (
            <tr key={`filler-${i}`} style={{ borderBottom: '1px solid #d4d4d8', height: '22px' }}>
              <td style={{ padding: '2px' }}></td>
              <td style={{ padding: '2px' }}></td>
              <td style={{ padding: '2px' }}></td>
              <td style={{ padding: '2px' }}></td>
              <td style={{ padding: '2px' }}></td>
              <td style={{ padding: '2px' }}></td>
              <td style={{ padding: '2px' }}></td>
              <td style={{ padding: '2px' }}></td>
              <td style={{ padding: '2px' }}></td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 0.65fr', gap: '8px' }}>
        <div
          style={{
            gridColumn: '1 / -1',
            border: '1px solid #000',
            padding: '4px 6px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
          }}
        >
          <span style={{ fontWeight: '700' }}>قابل پرداخت:</span>
          <div
            style={{
              fontWeight: '700',
              borderBottom: '1px solid #000',
              paddingBottom: '2px',
              minHeight: '22px',
            }}
          >
            {amountWords}
          </div>
        </div>
        <div style={{ gridColumn: '1' }}>
          {[
            ['جمع کل:', money(gross)],
            ['جمع مبلغ تخفیف:', money(discount)],
            ['جمع مبلغ افزوده:', money(tax)],
            ['جمع مبلغ حمل و غیره:', money(freight)],
            ['مبلغ این فاکتور:', money(netInvoice)],
            ['مانده قبلی (بس):', money(prevBalance)],
            ['مبلغ پرداختی / علی‌الحساب:', money(paidAdvance)],
            ['کل قابل پرداخت (بس):', money(totalPayable)],
          ].map((row, i) => (
            <div
              key={row[0]}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                minHeight: '24px',
                lineHeight: '1.5',
                padding: '4px 8px',
                border: '1px solid #000',
                borderTop: i === 0 ? '1px solid #000' : '0',
                fontWeight: i === 7 ? '700' : '500',
                fontSize: i === 7 ? '11.5px' : '10.5px',
              }}
            >
              <span>{row[0]}</span>
              <span style={{ direction: 'ltr' }}>{row[1]}</span>
            </div>
          ))}
        </div>
        <div style={{ gridColumn: '2', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div
            style={{
              border: '1px solid #000',
              padding: '6px',
              textAlign: 'center',
              fontWeight: '700',
              minHeight: '40px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: '9px', color: '#333', marginBottom: '2px' }}>
              تعداد کل کارتن
            </span>
            <span>{pd(cartons)}</span>
          </div>
          <div
            style={{
              border: '1px solid #000',
              padding: '6px',
              textAlign: 'center',
              minHeight: '40px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: '9px', color: '#333' }}></span>
          </div>
        </div>
      </div>

      {/* Signatures */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '24px',
          marginTop: '14px',
          fontSize: '9px',
        }}
      >
        <div style={{ textAlign: 'right' }}>
          <div
            style={{ marginBottom: '14px', borderBottom: '1px solid #000', minHeight: '44px' }}
          ></div>
          <div style={{ fontWeight: '700' }}>مهر و امضای مشتری</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div
            style={{ marginBottom: '14px', borderBottom: '1px solid #000', minHeight: '44px' }}
          ></div>
          <div style={{ fontWeight: '700' }}>تحویل دهنده:</div>
        </div>
        <div style={{ textAlign: 'left' }}>
          <div
            style={{ marginBottom: '14px', borderBottom: '1px solid #000', minHeight: '44px' }}
          ></div>
          <div style={{ fontWeight: '700' }}>
            کد صادرکننده: {pd(invoice.issuerCode)}{' '}
            <span style={{ fontWeight: 'normal' }}>مطابق</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '8.5px', color: '#555' }}>
        صادر شده توسط سیستم حسابداری SHAHRASP — {fmtDate(new Date().toISOString())}
      </div>
    </div>
  );
}
