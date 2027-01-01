import type { Contact } from '@/types';
import { contactTypeLabel } from '@/lib/statusLabels';

interface Props {
  contact: Contact;
  onEdit: () => void;
  onBack: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  currentIndex?: number;
  totalCount?: number;
}

const fieldRow = (label: string, value: React.ReactNode) => (
  <div
    style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginBottom: '10px' }}
  >
    <span style={{ color: '#71717A', fontSize: '13px', fontWeight: '500' }}>{label}</span>
    <div style={{ color: '#F4F4F5', fontSize: '14px' }}>{value}</div>
  </div>
);

const money = (minor: number) => {
  const raw = Math.abs(minor).toLocaleString('en-US');
  return `${raw} تومان`;
};

const statusPill = (isActive: boolean) =>
  ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    fontWeight: '700',
    background: isActive ? 'rgba(16,185,129,0.12)' : 'rgba(161,161,161,0.12)',
    color: isActive ? '#10B981' : '#A1A1AA',
    padding: '4px 10px',
    borderRadius: '8px',
  }) as const;

const dot = (color: string) =>
  ({
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: color,
  }) as const;

const card = (title: string, children: React.ReactNode) => (
  <section
    style={{
      background: '#121418',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '16px',
      padding: '20px 22px',
    }}
  >
    <h3
      style={{
        color: '#F4F4F5',
        fontSize: '15px',
        fontWeight: '700',
        margin: '0 0 14px 0',
        letterSpacing: '-0.01em',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <span
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: '#F59E0B',
          display: 'inline-block',
        }}
      />
      {title}
    </h3>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>{children}</div>
  </section>
);

export default function ContactEditorView({
  contact,
  onEdit,
  onBack,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  currentIndex,
  totalCount,
}: Props) {
  return (
    <div style={{ fontFamily: "'Vazirmatn Variable', Vazirmatn, system-ui, sans-serif" }}>
      <div className="max-w-[1520px] mx-auto px-6 py-12">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '34px',
          }}
        >
          <div>
            <h1
              style={{
                color: '#F4F4F5',
                fontSize: '20px',
                fontWeight: '700',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              مشاهده جزئیات مخاطب
            </h1>
            <p style={{ color: '#A1A1AA', fontSize: '13px', margin: '6px 0 0 0' }}>
              نمایش زیرساختی و خواندنی مشخصات مخاطب
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                background: 'transparent',
                color: '#A1A1AA',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '14px',
                fontWeight: '600',
                border: '1px solid rgba(255,255,255,0.10)',
                cursor: 'pointer',
              }}
            >
              بازگشت به لیست
            </button>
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
              }}
            >
              ویرایش مخاطب
            </button>
          </div>
        </div>

        {hasPrev !== undefined && hasNext !== undefined && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              marginBottom: '30px',
              padding: '12px 18px',
              direction: 'ltr',
              background: '#121418',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '12px',
            }}
          >
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              style={{
                background: 'transparent',
                color: hasPrev ? '#F4F4F5' : '#71717A',
                borderRadius: '10px',
                padding: '8px 16px',
                fontSize: '18px',
                fontWeight: '700',
                border: '1px solid rgba(255,255,255,0.10)',
                cursor: hasPrev ? 'pointer' : 'not-allowed',
                opacity: hasPrev ? 1 : 0.5,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '40px',
              }}
            >
              ←
            </button>
            <div
              style={{ color: '#A1A1AA', fontSize: '13px', minWidth: '120px', textAlign: 'center' }}
            >
              مخاطب {currentIndex !== undefined ? currentIndex + 1 : 1} از {totalCount ?? 0}
            </div>
            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              style={{
                background: 'transparent',
                color: hasNext ? '#F4F4F5' : '#71717A',
                borderRadius: '10px',
                padding: '8px 16px',
                fontSize: '18px',
                fontWeight: '700',
                border: '1px solid rgba(255,255,255,0.10)',
                cursor: hasNext ? 'pointer' : 'not-allowed',
                opacity: hasNext ? 1 : 0.5,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '40px',
              }}
            >
              →
            </button>
          </div>
        )}

        {/* Grid of cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {/* Card 1: Identification */}
          {card(
            'شناسه‌یی',
            <div>
              {fieldRow('نام', contact.name)}
              {fieldRow('کد ملی / شماره پدیده', contact.national_id || '—')}
              {fieldRow('شماره اقتصادی', contact.economic_code || '—')}
              {fieldRow('شناسه ملی حقوقی', contact.shenase_melli_legal || '—')}
              {fieldRow('شخص تماس', contact.contact_person || '—')}
              {fieldRow('نوع طرف حساب', contactTypeLabel(contact.type))}
            </div>
          )}

          {/* Card 2: Contact & Address */}
          {card(
            'تماس و آدرس',
            <div>
              {fieldRow('ایمیل', contact.email || '—')}
              {fieldRow('تلفن', contact.phone || '—')}
              {fieldRow('فکس', contact.fax || '—')}
              {fieldRow('نشانی', contact.address || '—')}
              {fieldRow('شهر', contact.city || '—')}
              {fieldRow('استان', contact.province || '—')}
              {fieldRow('کد پستی', contact.postal_code || '—')}
              {fieldRow('واحد پول', contact.currency === 'IRR' ? 'تومان (IRT)' : contact.currency)}
            </div>
          )}

          {/* Card 3: Accounting & Banking */}
          {card(
            'حساب‌دارى و بانكى',
            <div>
              {fieldRow('شماره حساب بانكى', contact.bank_account || '—')}
              {fieldRow('شبای', contact.iban || '—')}
              {fieldRow('کد مشترى', contact.customer_code || '—')}
              {fieldRow('کد تأمین‌کننده', contact.supplier_code || '—')}
              {fieldRow(
                'سقفاعتبار',
                contact.credit_limit_minor > 0 ? money(contact.credit_limit_minor) : '—'
              )}
              {fieldRow('شرط پرداخت', contact.payment_terms || '—')}
              {fieldRow(
                'وضعیت',
                <span
                  style={{
                    ...statusPill(contact.is_active),
                    color: contact.is_active ? '#F4F4F5' : '#A1A1AA',
                  }}
                >
                  <span style={dot(contact.is_active ? '#10B981' : '#A1A1AA')} />
                  {contact.is_active ? 'فعال' : 'غیرفعال'}
                </span>
              )}
            </div>
          )}

          {/* Card 4: Balances */}
          {card(
            'موجودي',
            <div>
              {fieldRow('مبلغ دریافتی', money(contact.receivable_balance_minor))}
              {fieldRow('مبلغ پرداختی', money(contact.payable_balance_minor))}
            </div>
          )}

          {/* Card 5: Metadata */}
          {card(
            'تاريخچه',
            <div>
              {fieldRow('تاريخ ایجاد', contact.created_at)}
              {fieldRow('آخرين ویرایش', contact.updated_at)}
            </div>
          )}

          {/* Card 6: Notes */}
          {card(
            'يادداشتها',
            <div style={{ gridColumn: '1 / -1' }}>
              {fieldRow('', contact.notes || 'توضیحات ثبت نشده است.')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
