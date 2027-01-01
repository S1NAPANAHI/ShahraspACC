import { useEffect, useMemo } from 'react';
import { toEnDigits } from '@/lib/persian';
import constants from './invoiceConstants';
import type { Contact } from '@/types';

interface InvoiceBuyerCardProps {
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  buyerMobile: string;
  buyerAddress: string;
  buyerDescription: string;
  previousBalance: number;
  contacts: Contact[];
  onBuyerIdChange: (id: string) => void;
  onBuyerNameChange: (value: string) => void;
  onBuyerPhoneChange: (value: string) => void;
  onBuyerMobileChange: (value: string) => void;
  onBuyerAddressChange: (value: string) => void;
  onBuyerDescriptionChange: (value: string) => void;
  onPreviousBalanceChange: (value: number) => void;
  onReloadContacts: () => void;
}

export default function InvoiceBuyerCard({
  buyerId,
  buyerName,
  buyerPhone,
  buyerMobile,
  buyerAddress,
  buyerDescription,
  previousBalance,
  contacts,
  onBuyerIdChange,
  onBuyerNameChange,
  onBuyerPhoneChange,
  onBuyerMobileChange,
  onBuyerAddressChange,
  onBuyerDescriptionChange,
  onPreviousBalanceChange,
  onReloadContacts,
}: InvoiceBuyerCardProps) {
  const selectedBuyer = useMemo(() => contacts.find(c => c.id === buyerId), [contacts, buyerId]);

  useEffect(() => {
    if (selectedBuyer) {
      onBuyerNameChange(selectedBuyer.name ?? '');
      onBuyerPhoneChange(selectedBuyer.phone ?? '');
      onBuyerMobileChange(selectedBuyer.phone ?? '');
      onBuyerAddressChange(selectedBuyer.address ?? '');
      onPreviousBalanceChange(selectedBuyer.receivable_balance_minor ?? 0);
    }
  }, [
    selectedBuyer,
    onBuyerNameChange,
    onBuyerPhoneChange,
    onBuyerMobileChange,
    onBuyerAddressChange,
    onPreviousBalanceChange,
  ]);

  return (
    <section
      className="rounded-xl p-5"
      style={{
        background: constants.CARD_BG,
        borderRadius: constants.CARD_RADIUS,
        padding: constants.CARD_PADDING,
      }}
    >
      <div style={constants.sectionHeaderStyle}>
        <span style={constants.sectionDotStyle} />
        <h2 style={constants.sectionTitleStyle}>خریدار</h2>
        <span style={constants.sectionSubtitleStyle}>(کد + نام)</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
        <div className="flex flex-col gap-1">
          <input
            type="text"
            value={buyerName}
            onChange={e => {
              onBuyerNameChange(e.target.value);
              onBuyerIdChange(selectedBuyer?.id ?? '');
            }}
            placeholder="۱۱۱۸۵ - پناهی شهریار"
            className="w-full px-3 py-2 text-sm"
            style={constants.inputStyle}
            required
          />
          <datalist id="buyer-list">
            {contacts.map(c => (
              <option key={c.id} value={`${c.customer_code ?? ''} - ${c.name ?? ''}`}></option>
            ))}
          </datalist>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            تلفن
          </span>
          <input
            type="text"
            dir="ltr"
            value={buyerPhone}
            onChange={e => onBuyerPhoneChange(e.target.value)}
            placeholder="تلفن"
            className="w-full px-3 py-2 text-sm font-mono"
            style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            همراه
          </span>
          <input
            type="text"
            dir="ltr"
            value={buyerMobile}
            onChange={e => onBuyerMobileChange(e.target.value)}
            placeholder="همراه"
            className="w-full px-3 py-2 text-sm font-mono"
            style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs" style={{ color: constants.MUTED }}>
          آدرس
        </span>
        <input
          type="text"
          value={buyerAddress}
          onChange={e => onBuyerAddressChange(e.target.value)}
          placeholder="آدرس خریدار"
          className="w-full px-3 py-2 text-sm"
          style={constants.inputStyle}
        />
      </div>
      <div className="mt-3 flex flex-col gap-1">
        <span className="text-xs" style={{ color: constants.MUTED }}>
          شرح
        </span>
        <textarea
          value={buyerDescription}
          onChange={e => onBuyerDescriptionChange(e.target.value)}
          placeholder="توضیحات تکمیلی…"
          rows={2}
          className="w-full px-3 py-2 text-sm"
          style={constants.inputStyle}
        />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs" style={{ color: constants.MUTED }}>
            مانده قبلی (بس)
          </span>
          <input
            type="text"
            dir="ltr"
            value={constants.printMoney(previousBalance)}
            onChange={e => onPreviousBalanceChange(parseDigits(e.target.value))}
            readOnly
            className="w-full px-3 py-2 text-sm font-mono"
            style={{ ...constants.inputStyle, background: '#121418' }}
          />
        </div>
        <button
          type="button"
          onClick={onReloadContacts}
          style={{
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.10)',
            color: constants.MUTED,
            borderRadius: '8px',
            padding: '10px 16px',
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          بازخوانی لیست مشتریان
        </button>
      </div>
    </section>
  );
}

function parseDigits(s: string): number {
  return Number(toEnDigits(s.replace(/,/g, '').replace(/'/g, ''))) || 0;
}
