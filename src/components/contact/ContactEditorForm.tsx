import { useCallback, useState } from 'react';
import type { Contact, ContactType, CreateContactInput, UpdateContactInput } from '@/types';
import ContactEditorFormSections from './ContactEditorFormSections';

interface Props {
  mode: 'add' | 'edit';
  initial?: Contact | null;
  busy: boolean;
  onSave: (input: CreateContactInput | UpdateContactInput) => Promise<void>;
  onCancel: () => void;
}

export default function ContactEditorForm({ mode, initial, busy, onSave, onCancel }: Props) {
  const saveLabel = mode === 'edit' ? 'ذخیره تغییرات' : 'ثبت طرف حساب';
  const [name, setName] = useState(initial?.name ?? '');
  const [nationalId, setNationalId] = useState(initial?.national_id ?? '');
  const [economicCode, setEconomicCode] = useState(initial?.economic_code ?? '');
  const [shenaseMelliLegal, setShenaseMelliLegal] = useState(initial?.shenase_melli_legal ?? '');
  const [contactPerson, setContactPerson] = useState(initial?.contact_person ?? '');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [fax, setFax] = useState(initial?.fax ?? '');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [city, setCity] = useState(initial?.city ?? '');
  const [province, setProvince] = useState(initial?.province ?? '');
  const [postalCode, setPostalCode] = useState(initial?.postal_code ?? '');
  const [type, setType] = useState<ContactType>(initial?.type ?? 'customer');
  const [currency, setCurrency] = useState(initial?.currency ?? 'IRR');
  const [bankAccount, setBankAccount] = useState(initial?.bank_account ?? '');
  const [iban, setIban] = useState(initial?.iban ?? '');
  const [customerCode, setCustomerCode] = useState(initial?.customer_code ?? '');
  const [supplierCode, setSupplierCode] = useState(initial?.supplier_code ?? '');
  const [creditLimit, setCreditLimit] = useState(String(initial?.credit_limit_minor ?? ''));
  const [paymentTerms, setPaymentTerms] = useState(initial?.payment_terms ?? '');
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [hasChanges, setHasChanges] = useState(false);

  const setField = useCallback((key: string, value: string) => {
    switch (key) {
      case 'name':
        setName(value);
        break;
      case 'national_id':
        setNationalId(value);
        break;
      case 'economic_code':
        setEconomicCode(value);
        break;
      case 'shenase_melli_legal':
        setShenaseMelliLegal(value);
        break;
      case 'contact_person':
        setContactPerson(value);
        break;
      case 'email':
        setEmail(value);
        break;
      case 'phone':
        setPhone(value);
        break;
      case 'fax':
        setFax(value);
        break;
      case 'address':
        setAddress(value);
        break;
      case 'city':
        setCity(value);
        break;
      case 'province':
        setProvince(value);
        break;
      case 'postal_code':
        setPostalCode(value);
        break;
      case 'type':
        setType(value as ContactType);
        break;
      case 'currency':
        setCurrency(value);
        break;
      case 'bank_account':
        setBankAccount(value);
        break;
      case 'iban':
        setIban(value);
        break;
      case 'customer_code':
        setCustomerCode(value);
        break;
      case 'supplier_code':
        setSupplierCode(value);
        break;
      case 'credit_limit':
        setCreditLimit(value);
        break;
      case 'payment_terms':
        setPaymentTerms(value);
        break;
      case 'notes':
        setNotes(value);
        break;
    }
    setErrors(prev => ({ ...prev, [key]: undefined }));
    setHasChanges(true);
  }, []);

  const validate = useCallback((): boolean => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'نام طرف حساب الزامی است';
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [name]);

  const handleSave = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      if (!validate()) return;
      const input: CreateContactInput | UpdateContactInput = {
        ...(mode === 'edit' ? { id: initial!.id } : {}),
        name: name.trim(),
        national_id: nationalId.trim(),
        economic_code: economicCode.trim(),
        shenase_melli_legal: shenaseMelliLegal.trim(),
        contact_person: contactPerson.trim(),
        email,
        phone,
        fax,
        address,
        city,
        province,
        postal_code: postalCode.trim(),
        type,
        currency,
        bank_account: bankAccount.trim(),
        iban: iban.trim(),
        customer_code: customerCode.trim(),
        supplier_code: supplierCode.trim(),
        credit_limit_minor: parseInt(creditLimit.replace(/[^۰-۹0-9-]/g, '')) || 0,
        payment_terms: paymentTerms.trim(),
        is_active: isActive,
        notes,
      };
      await onSave(input);
    },
    [
      mode,
      initial,
      name,
      nationalId,
      economicCode,
      shenaseMelliLegal,
      contactPerson,
      email,
      phone,
      fax,
      address,
      city,
      province,
      postalCode,
      type,
      currency,
      bankAccount,
      iban,
      customerCode,
      supplierCode,
      creditLimit,
      paymentTerms,
      isActive,
      notes,
      onSave,
      validate,
    ]
  );

  const handleCancel = useCallback(() => {
    if (hasChanges && !window.confirm('تغییرات ذخیره نشده‌اند. از انصراف اطمینان دارید؟')) return;
    onCancel();
  }, [hasChanges, onCancel]);

  const title = mode === 'add' ? 'ثبت طرف حساب جدید' : 'ویرایش طرف حساب';
  const subtitle =
    mode === 'add'
      ? 'اطلاعات طرف حساب را برای ثبت در SHAHRASP وارد کنید (فقط نام الزامی است)'
      : 'تغییرات را در مشخصات طرف حساب اعمال کنید';

  return (
    <form
      onSubmit={handleSave}
      className="w-full max-w-3xl mx-auto flex flex-col gap-4"
      style={{ background: 'transparent' }}
    >
      <div style={{ marginBottom: '24px' }}>
        <h2
          style={{
            color: '#F4F4F5',
            fontSize: '20px',
            fontWeight: '700',
            margin: 0,
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </h2>
        <p style={{ color: '#A1A1AA', fontSize: '13px', margin: '6px 0 0 0' }}>{subtitle}</p>
      </div>
      <ContactEditorFormSections
        name={name}
        nationalId={nationalId}
        economicCode={economicCode}
        shenaseMelliLegal={shenaseMelliLegal}
        contactPerson={contactPerson}
        email={email}
        phone={phone}
        fax={fax}
        address={address}
        city={city}
        province={province}
        postalCode={postalCode}
        type={type}
        currency={currency}
        bankAccount={bankAccount}
        iban={iban}
        customerCode={customerCode}
        supplierCode={supplierCode}
        creditLimit={creditLimit}
        paymentTerms={paymentTerms}
        isActive={isActive}
        notes={notes}
        errors={errors}
        setField={setField}
        setIsActive={setIsActive}
      />
      <div
        style={{
          marginTop: '26px',
          display: 'flex',
          gap: '10px',
          justifyContent: 'flex-end',
          paddingTop: '16px',
          borderTop: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <button
          type="button"
          onClick={handleCancel}
          disabled={busy}
          style={{
            background: 'transparent',
            color: '#A1A1AA',
            borderRadius: '8px',
            padding: '10px 24px',
            fontSize: '14px',
            fontWeight: '600',
            border: '1px solid rgba(255,255,255,0.10)',
            cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy ? 0.5 : 1,
          }}
        >
          انصراف
        </button>
        <button
          type="button"
          onClick={() => {
            void handleSave();
          }}
          disabled={busy}
          style={{
            background: busy ? '#B45309' : '#F59E0B',
            color: '#0B0C0E',
            borderRadius: '8px',
            padding: '10px 24px',
            fontSize: '14px',
            fontWeight: '700',
            border: 'none',
            cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy ? 0.6 : 1,
          }}
        >
          {saveLabel}
        </button>
      </div>
    </form>
  );
}
