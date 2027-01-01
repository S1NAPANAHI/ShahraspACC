import { contactTypeLabel } from '@/lib/statusLabels';
import { Label } from '@/components/ui/label';

const selectStyle = {
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--color-border)',
  background: 'var(--color-surface)',
  color: 'var(--color-ink)',
} as const;

const CURRENCY_OPTIONS = [
  { value: 'IRR', label: 'تومان (IRT)' },
  { value: 'EUR', label: 'یورو (EUR)' },
];

const section = (title: string, children: React.ReactNode) => (
  <section
    style={{
      background: '#121418',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '16px',
      padding: '20px 22px',
      marginBottom: '16px',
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
    {children}
  </section>
);

const field = (label: string, required: boolean, input: React.ReactNode) => (
  <div className="flex flex-col gap-1">
    <Label
      htmlFor={label.toLowerCase().replace(/\s+/g, '-')}
      className="text-sm font-medium"
      style={{ color: '#71717A' }}
    >
      {label}
      {required ? ' *' : ''}
    </Label>
    {input}
  </div>
);

export interface ContactEditorFormSectionsProps {
  name: string;
  nationalId: string;
  economicCode: string;
  shenaseMelliLegal: string;
  contactPerson: string;
  email: string;
  phone: string;
  fax: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  type: string;
  currency: string;
  bankAccount: string;
  iban: string;
  customerCode: string;
  supplierCode: string;
  creditLimit: string;
  paymentTerms: string;
  isActive: boolean;
  notes: string;
  errors: Record<string, string | undefined>;
  setField: (key: string, value: string) => void;
  setIsActive: (v: boolean) => void;
}

export default function ContactEditorFormSections(p: ContactEditorFormSectionsProps) {
  const setField = p.setField;
  return (
    <>
      {section(
        'شناسایی',
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field(
            'نام طرف حساب *',
            true,
            <input
              id="contact-name"
              value={p.name}
              onChange={e => setField('name', e.target.value)}
              required
              className="w-full px-3 py-2 text-sm"
              style={{
                ...selectStyle,
                borderColor: p.errors.name ? 'rgba(239,68,68,0.5)' : undefined,
              }}
            />
          )}
          {field(
            'کد ملی / شماره پدیده',
            false,
            <input
              id="contact-national-id"
              value={p.nationalId}
              onChange={e => setField('national_id', e.target.value)}
              dir="ltr"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'شماره اقتصادی',
            false,
            <input
              id="contact-economic-code"
              value={p.economicCode}
              onChange={e => setField('economic_code', e.target.value)}
              dir="ltr"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'شناسه ملی حقوقی',
            false,
            <input
              id="contact-shenase-melli-legal"
              value={p.shenaseMelliLegal}
              onChange={e => setField('shenase_melli_legal', e.target.value)}
              dir="ltr"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'شخص تماس',
            false,
            <input
              id="contact-person"
              value={p.contactPerson}
              onChange={e => setField('contact_person', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'نوع طرف حساب',
            false,
            <select
              id="contact-type"
              value={p.type}
              onChange={e => setField('type', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            >
              <option value="customer">{contactTypeLabel('customer')}</option>
              <option value="supplier">{contactTypeLabel('supplier')}</option>
              <option value="both">{contactTypeLabel('both')}</option>
            </select>
          )}
        </div>
      )}
      {section(
        'تماس و آدرس',
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field(
            'ایمیل',
            false,
            <input
              id="contact-email"
              type="email"
              dir="ltr"
              value={p.email}
              onChange={e => setField('email', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'تلفن',
            false,
            <input
              id="contact-phone"
              type="tel"
              dir="ltr"
              value={p.phone}
              onChange={e => setField('phone', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'فکس',
            false,
            <input
              id="contact-fax"
              type="tel"
              dir="ltr"
              value={p.fax}
              onChange={e => setField('fax', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'نشانی',
            false,
            <textarea
              id="contact-address"
              value={p.address}
              onChange={e => setField('address', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'شهر',
            false,
            <input
              id="contact-city"
              value={p.city}
              onChange={e => setField('city', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'استان',
            false,
            <input
              id="contact-province"
              value={p.province}
              onChange={e => setField('province', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'کد پستی',
            false,
            <input
              id="contact-postal-code"
              value={p.postalCode}
              onChange={e => setField('postal_code', e.target.value)}
              dir="ltr"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'واحد پول',
            false,
            <select
              id="contact-currency"
              value={p.currency}
              onChange={e => setField('currency', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            >
              {CURRENCY_OPTIONS.map(c => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          )}
        </div>
      )}
      {section(
        'حساب‌دارى و بانكى',
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field(
            'شماره حساب بانكى',
            false,
            <input
              id="contact-bank-account"
              value={p.bankAccount}
              onChange={e => setField('bank_account', e.target.value)}
              dir="ltr"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'شبای',
            false,
            <input
              id="contact-iban"
              value={p.iban}
              onChange={e => setField('iban', e.target.value)}
              dir="ltr"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'کد مشترى',
            false,
            <input
              id="contact-customer-code"
              value={p.customerCode}
              onChange={e => setField('customer_code', e.target.value)}
              dir="ltr"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'کد تأمین‌کننده',
            false,
            <input
              id="contact-supplier-code"
              value={p.supplierCode}
              onChange={e => setField('supplier_code', e.target.value)}
              dir="ltr"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'سقفاعتبار',
            false,
            <input
              id="contact-credit-limit"
              type="tel"
              dir="ltr"
              value={p.creditLimit}
              onChange={e => setField('credit_limit', e.target.value)}
              placeholder="۰"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'شرط پرداخت',
            false,
            <input
              id="contact-payment-terms"
              value={p.paymentTerms}
              onChange={e => setField('payment_terms', e.target.value)}
              placeholder="مثلاً ۳۰ روزه"
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
          {field(
            'فعال',
            false,
            <div className="flex items-center gap-2">
              <input
                id="contact-is-active"
                type="checkbox"
                checked={p.isActive}
                onChange={e => p.setIsActive(e.target.checked)}
                style={{ accentColor: '#F59E0B' }}
              />
              <label
                htmlFor="contact-is-active"
                className="text-sm font-medium"
                style={{ color: '#E4E4E7', cursor: 'pointer' }}
              >
                طرف حساب فعال است
              </label>
            </div>
          )}
        </div>
      )}
      {section(
        'يادداشت',
        <div className="flex flex-col gap-1">
          {field(
            'يادداشتها',
            false,
            <textarea
              id="contact-notes"
              value={p.notes}
              onChange={e => setField('notes', e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={selectStyle}
            />
          )}
        </div>
      )}
    </>
  );
}
