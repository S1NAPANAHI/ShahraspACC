import { useState, useCallback } from 'react';
import type { Cheque, CreateChequeInput } from '@/types/cheque';
import { toJalaali, toGregorian } from '@/components/ui/jalali';

export interface ChequeFormProps {
  cheque?: Cheque;
  onSave: (input: CreateChequeInput & { id?: string; status?: Cheque['status'] }) => Promise<void>;
  onCancel: () => void;
  busy?: boolean;
}

const SECTION_CARD: React.CSSProperties = {
  background: '#2D2D2D',
  borderRadius: '14px',
  padding: '24px',
  marginBottom: '20px',
};

const SECTION_HEADER: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginBottom: '4px',
};

const SECTION_TITLE: React.CSSProperties = {
  color: '#FFFFFF',
  fontSize: '15px',
  fontWeight: 600,
  margin: 0,
};

const SECTION_SUBTITLE: React.CSSProperties = {
  color: '#A1A1AA',
  fontSize: '12px',
  marginBottom: '16px',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  color: '#D4D4D8',
  fontSize: '13px',
  fontWeight: 500,
};

const INPUT_STYLE: React.CSSProperties = {
  width: '100%',
  height: '42px',
  padding: '0 12px',
  background: '#1E1E1E',
  color: '#F4F4F5',
  border: '1px solid #323640',
  borderRadius: '10px',
  fontSize: '14px',
  boxSizing: 'border-box',
};

const SELECT_STYLE: React.CSSProperties = {
  ...INPUT_STYLE,
  appearance: 'none',
  cursor: 'pointer',
};

const TEXTAREA_STYLE: React.CSSProperties = {
  ...INPUT_STYLE,
  resize: 'vertical',
  minHeight: '100px',
  padding: '10px 12px',
};

const FOOTER: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '10px',
  paddingTop: '16px',
  marginTop: '8px',
  borderTop: '1px solid rgba(255,255,255,0.06)',
};

const CANCEL_BTN: React.CSSProperties = {
  background: '#242424',
  border: '1px solid #424242',
  borderRadius: '8px',
  color: '#D4D8E2',
  padding: '10px 20px',
  fontSize: '14px',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'border-color 150ms, background 150ms',
};

const SAVE_BTN: React.CSSProperties = {
  background: '#E0A030',
  color: '#111317',
  border: 'none',
  borderRadius: '8px',
  padding: '10px 24px',
  fontSize: '14px',
  fontWeight: 700,
  cursor: 'pointer',
  transition: 'background 150ms',
};

export default function ChequeForm({ cheque, onSave, onCancel, busy = false }: ChequeFormProps) {
  const isEdit = !!cheque?.id;

  const toJalaliDisplay = (iso: string | null): string => {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const j = toJalaali(d);
    return `${j.jy}/${String(j.jm).padStart(2, '0')}/${String(j.jd).padStart(2, '0')}`;
  };

  const toIsoDate = (jalaliStr: string): string => {
    const parts = jalaliStr.split('/');
    if (parts.length !== 3) return '';
    const g = toGregorian(parseInt(parts[0], 10), parseInt(parts[1], 10), parseInt(parts[2], 10));
    return `${g.getFullYear()}-${String(g.getMonth() + 1).padStart(2, '0')}-${String(g.getDate()).padStart(2, '0')}`;
  };

  const [values, setValues] = useState<CreateChequeInput & { status?: Cheque['status'] }>({
    cheque_number: cheque?.cheque_number ?? '',
    direction: cheque?.direction ?? 'receivable',
    party: cheque?.party ?? '',
    bank: cheque?.bank ?? '',
    account_number: cheque?.account_number ?? '',
    amount_minor: cheque?.amount_minor ?? 0,
    currency: cheque?.currency ?? 'IRR',
    issue_date: cheque ? toJalaliDisplay(cheque.issue_date) : '',
    due_date: cheque ? toJalaliDisplay(cheque.due_date) : '',
    description: cheque?.description ?? null,
    status: cheque?.status ?? 'issued',
  });

  const setField = useCallback(
    <K extends keyof CreateChequeInput>(key: K, value: CreateChequeInput[K]) => {
      setValues(prev => ({ ...prev, [key]: value }));
    },
    []
  );

  const validate = useCallback((): boolean => {
    let ok = true;
    if (!values.cheque_number) ok = false;
    if (!values.party) ok = false;
    if (!values.bank) ok = false;
    if (!values.amount_minor || values.amount_minor <= 0) ok = false;
    if (!values.issue_date) ok = false;
    if (!values.due_date) ok = false;
    if (values.issue_date && values.due_date && values.due_date < values.issue_date) ok = false;
    return ok;
  }, [values]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!validate()) return;
      onSave({
        ...values,
        id: cheque?.id,
        status: values.status,
        issue_date: toIsoDate(values.issue_date),
        due_date: toIsoDate(values.due_date),
      } as CreateChequeInput & { id?: string; status?: Cheque['status'] });
    },
    [values, validate, cheque?.id, onSave]
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" dir="rtl">
      {/* Section 1: اطلاعات اصلی چک */}
      <section style={SECTION_CARD}>
        <div style={SECTION_HEADER}>
          <span style={{ color: '#A1A1AA', fontSize: '14px' }} />
          <h3 style={SECTION_TITLE}>اطلاعات اصلی چک</h3>
        </div>
        <p style={SECTION_SUBTITLE}>ثبت مشخصات پایه‌ای چک</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label style={LABEL_STYLE}>شماره چک *</label>
            <input
              style={INPUT_STYLE}
              value={values.cheque_number}
              onChange={e => setField('cheque_number', e.target.value)}
            />
          </div>
          <div>
            <label style={LABEL_STYLE}>جهت *</label>
            <select
              style={SELECT_STYLE}
              value={values.direction}
              onChange={e => setField('direction', e.target.value as 'receivable' | 'payable')}
            >
              <option value="receivable">دریافتنی</option>
              <option value="payable">پرداختنی</option>
            </select>
          </div>
          <div>
            <label style={LABEL_STYLE}>شخص *</label>
            <input
              style={INPUT_STYLE}
              value={values.party}
              onChange={e => setField('party', e.target.value)}
            />
          </div>
          <div>
            <label style={LABEL_STYLE}>بانک *</label>
            <input
              style={INPUT_STYLE}
              value={values.bank}
              onChange={e => setField('bank', e.target.value)}
            />
          </div>
          <div>
            <label style={LABEL_STYLE}>شماره حساب</label>
            <input
              style={INPUT_STYLE}
              value={values.account_number}
              onChange={e => setField('account_number', e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Section 2: مالی و تاریخ‌ها */}
      <section style={SECTION_CARD}>
        <div style={SECTION_HEADER}>
          <span style={{ color: '#A1A1AA', fontSize: '14px' }} />
          <h3 style={SECTION_TITLE}>مالی و تاریخ‌ها</h3>
        </div>
        <p style={SECTION_SUBTITLE}>مبلغ، ارز و تاریخ‌های مهم چک</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label style={LABEL_STYLE}>مبلغ (ریال) *</label>
            <input
              type="number"
              style={INPUT_STYLE}
              value={values.amount_minor}
              onChange={e => setField('amount_minor', Number(e.target.value))}
            />
          </div>
          <div>
            <label style={LABEL_STYLE}>ارز</label>
            <input
              style={INPUT_STYLE}
              value={values.currency}
              onChange={e => setField('currency', e.target.value)}
            />
          </div>
          <div>
            <label style={LABEL_STYLE}>تاریخ صدور *</label>
            <input
              type="text"
              style={INPUT_STYLE}
              value={values.issue_date}
              onChange={e => setField('issue_date', e.target.value)}
              placeholder="۱۴۰۵/۱۰/۱۰"
            />
          </div>
          <div>
            <label style={LABEL_STYLE}>تاریخ سررسید *</label>
            <input
              type="text"
              style={INPUT_STYLE}
              value={values.due_date}
              onChange={e => setField('due_date', e.target.value)}
              placeholder="۱۴۰۵/۱۰/۱۰"
            />
          </div>
        </div>
      </section>

      {/* Section 3: وضعیت و توضیحات */}
      <section style={SECTION_CARD}>
        <div style={SECTION_HEADER}>
          <span style={{ color: '#A1A1AA', fontSize: '14px' }} />
          <h3 style={SECTION_TITLE}>وضعیت و توضیحات</h3>
        </div>
        <p style={SECTION_SUBTITLE}>وضعیت فعلی چک و یادداشت‌های تکمیلی</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label style={LABEL_STYLE}>وضعیت</label>
            <select
              style={SELECT_STYLE}
              value={values.status}
              onChange={e =>
                setValues(prev => ({ ...prev, status: e.target.value as Cheque['status'] }))
              }
            >
              <option value="issued">صادرشده</option>
              <option value="deposited">واریز شده</option>
              <option value="cleared">پاس شده</option>
              <option value="bounced">برگشتی</option>
              <option value="returned">عادت شده</option>
              <option value="voided">لغو شده</option>
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={LABEL_STYLE}>توضیحات</label>
            <textarea
              style={TEXTAREA_STYLE}
              value={values.description ?? ''}
              onChange={e => setField('description', e.target.value || null)}
            />
          </div>
        </div>
      </section>

      <div style={FOOTER}>
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          style={{
            ...CANCEL_BTN,
            ...(busy ? { opacity: '0.6', cursor: 'not-allowed' } : {}),
          }}
        >
          انصراف
        </button>
        <button
          type="submit"
          disabled={busy}
          style={{
            ...SAVE_BTN,
            ...(busy ? { opacity: '0.6', cursor: 'not-allowed' } : {}),
          }}
        >
          {busy ? 'ذخیره...' : isEdit ? 'ذخیره تغییرات' : 'ثبت چک'}
        </button>
      </div>
    </form>
  );
}
