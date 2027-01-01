import { v4 as uuidv4 } from 'uuid';
import { useEffect, useMemo, useState } from 'react';
import { useInvoiceStore } from '@/stores/invoiceStore';
import { useContactStore } from '@/stores/contactStore';
import { useProductStore } from '@/stores/productStore';
import constants from './invoiceConstants';
import type { CreateInvoiceInput, UpdateInvoiceInput } from '@/types';
import { toInvoiceLineInput } from '@/lib/ipc/invoice';
import InvoiceHeaderCard from './InvoiceHeaderCard';
import InvoiceBuyerCard from './InvoiceBuyerCard';
import InvoiceLineTable from './InvoiceLineTable';
import InvoiceTotalsCard from './InvoiceTotalsCard';
import InvoiceFooterCard from './InvoiceFooterCard';
import InvoiceStickyActions from './InvoiceStickyActions';

interface LineInput {
  id: string;
  description: string;
  cartons: number;
  quantity: number;
  unit: string;
  unitPriceMinor: number;
  taxRate: number;
  discountRate: number;
  productId?: string | null;
}

const blankLine = (): LineInput => ({
  id: crypto.randomUUID(),
  description: '',
  cartons: 1,
  quantity: 1,
  unit: 'عدد',
  unitPriceMinor: 0,
  taxRate: 0,
  discountRate: 0,
  productId: null,
});

const calcRow = (l: LineInput) => {
  const gross = l.quantity * l.unitPriceMinor;
  const discount = Math.round(gross * (l.discountRate / 100));
  const taxable = gross - discount;
  const tax = Math.round(taxable * (l.taxRate / 100));
  const rowTotal = taxable + tax;
  return { gross, discount, taxable, tax, rowTotal };
};

export interface InvoiceEditorProps {
  initialInvoice?: any;
  onSave: (invoice: any) => void;
  onClose: () => void;
  onPrintPreview?: () => void;
}

export default function InvoiceEditor({
  initialInvoice,
  onSave,
  onClose,
  onPrintPreview,
}: InvoiceEditorProps) {
  const { create, update } = useInvoiceStore();
  const { contacts, loadAll } = useContactStore();
  const { products, loadAll: loadProducts } = useProductStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!initialInvoice?.id;

  // Header metadata
  const [invoiceNumber, setInvoiceNumber] = useState(initialInvoice?.number ?? 'AUTO');
  const [posCode, setPosCode] = useState(initialInvoice?.posCode ?? '');
  const [invoiceDate, setInvoiceDate] = useState(
    initialInvoice?.date ?? new Date().toISOString().slice(0, 10)
  );
  const [dispatchTime, setDispatchTime] = useState(initialInvoice?.dispatchTime ?? '');
  const [secondaryRef, setSecondaryRef] = useState(initialInvoice?.secondaryRef ?? '');
  const [seller, setSeller] = useState(initialInvoice?.seller ?? '');
  const [issuerCode, setIssuerCode] = useState(initialInvoice?.issuerCode ?? '');

  // Buyer
  const [buyerId, setBuyerId] = useState(initialInvoice?.buyerId ?? '');
  const [buyerName, setBuyerName] = useState(initialInvoice?.buyerName ?? '');
  const [buyerPhone, setBuyerPhone] = useState(initialInvoice?.buyerPhone ?? '');
  const [buyerMobile, setBuyerMobile] = useState(initialInvoice?.buyerMobile ?? '');
  const [buyerAddress, setBuyerAddress] = useState(initialInvoice?.buyerAddress ?? '');
  const [buyerDescription, setBuyerDescription] = useState(initialInvoice?.buyerDescription ?? '');
  const [previousBalance, setPreviousBalance] = useState(initialInvoice?.previousBalanceMinor ?? 0);

  // Lines
  const [lines, setLines] = useState<LineInput[]>(
    initialInvoice?.lines
      ? initialInvoice.lines.map((l: any) => ({
          id: l.id || uuidv4(),
          description: l.description,
          cartons: l.cartons ?? 0,
          quantity: l.quantity ?? 1,
          unit: l.unit ?? '',
          unitPriceMinor: l.unit_price_minor ?? 0,
          taxRate: l.tax_rate ?? 0,
          discountRate: l.discount_rate ?? 0,
          productId: l.product_id ?? null,
        }))
      : [blankLine()]
  );

  // Financials
  const [freightCharges, setFreightCharges] = useState(initialInvoice?.freightChargesMinor ?? 0);
  const [paidAdvance, setPaidAdvance] = useState(initialInvoice?.paidAdvanceMinor ?? 0);
  const [deliverer, setDeliverer] = useState(initialInvoice?.deliverer ?? '');

  useEffect(() => {
    if (!isEditing) void loadAll();
  }, [isEditing, loadAll]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const totals = useMemo(() => {
    let gross = 0,
      discount = 0,
      tax = 0,
      rowTotal = 0,
      cartons = 0;
    lines.forEach(l => {
      const r = calcRow(l);
      gross += r.gross;
      discount += r.discount;
      tax += r.tax;
      rowTotal += r.rowTotal;
      cartons += l.cartons;
    });
    const netInvoice = gross - discount + tax + freightCharges;
    const totalPayable = previousBalance + netInvoice - paidAdvance;
    return { gross, discount, tax, rowTotal, cartons, netInvoice, totalPayable };
  }, [lines, freightCharges, previousBalance, paidAdvance]);

  const handleAddLine = () => setLines(prev => [...prev, blankLine()]);
  const handleRemoveLine = (id: string) => setLines(prev => prev.filter(l => l.id !== id));
  const handleLineChange = (id: string, patch: Partial<LineInput>) => {
    setLines(prev => prev.map(l => (l.id === id ? { ...l, ...patch } : l)));
  };

  async function handleIssue() {
    setError('');
    if (!buyerName.trim()) {
      setError('نام خریدار الزامی است.');
      return;
    }
    if (lines.length === 0 || lines.every(l => !l.description.trim() && l.quantity <= 0)) {
      setError('حداقل یک ردیف کالا/خدمت لازم است.');
      return;
    }

    const input: CreateInvoiceInput = {
      date: invoiceDate,
      due_date: invoiceDate,
      currency: 'IRR',
      posCode,
      dispatchTime,
      secondaryRef,
      seller,
      issuerCode,
      buyer_id: buyerId || null,
      buyerName,
      buyerPhone,
      buyerMobile,
      buyerAddress,
      buyerDescription,
      previousBalanceMinor: previousBalance,
      freightChargesMinor: freightCharges,
      paidAdvanceMinor: paidAdvance,
      deliverer,
      notes: initialInvoice?.notes ?? '',
      lines: lines.map(toInvoiceLineInput),
    };

    setBusy(true);
    try {
      if (isEditing && initialInvoice?.id) {
        const updateInput: UpdateInvoiceInput = {
          id: initialInvoice.id,
          ...input,
          amount_paid_minor: initialInvoice.amount_paid_minor,
        };
        if (initialInvoice.status === 'draft') {
          updateInput.status = 'sent';
        }
        onSave(await update(updateInput));
      } else {
        const draft = await create(input);
        onSave(await update({ id: draft.id, status: 'sent' }));
      }
      setBusy(false);
    } catch (err) {
      setBusy(false);
      setError(String(err));
    }
  }

  if (error) {
    return (
      <div
        className="mb-4 rounded-md p-4"
        style={{ background: 'rgba(220,38,38,0.12)', color: constants.CANCELLED_TEXT }}
      >
        {error}
      </div>
    );
  }

  return (
    <div
      className="w-full max-w-7xl mx-auto p-4 flex flex-col min-h-[calc(100vh-4rem)] gap-4"
      dir="rtl"
      lang="fa"
      style={{
        color: constants.TEXT,
        fontFamily: "'Vazirmatn Variable', Vazirmatn, system-ui, sans-serif",
      }}
    >
      <InvoiceHeaderCard
        invoiceNumber={invoiceNumber}
        posCode={posCode}
        invoiceDate={invoiceDate}
        dispatchTime={dispatchTime}
        secondaryRef={secondaryRef}
        seller={seller}
        issuerCode={issuerCode}
        onInvoiceNumberChange={setInvoiceNumber}
        onPosCodeChange={setPosCode}
        onInvoiceDateChange={setInvoiceDate}
        onDispatchTimeChange={setDispatchTime}
        onSecondaryRefChange={setSecondaryRef}
        onSellerChange={setSeller}
        onIssuerCodeChange={setIssuerCode}
      />

      <InvoiceBuyerCard
        buyerId={buyerId}
        buyerName={buyerName}
        buyerPhone={buyerPhone}
        buyerMobile={buyerMobile}
        buyerAddress={buyerAddress}
        buyerDescription={buyerDescription}
        previousBalance={previousBalance}
        contacts={contacts}
        onBuyerIdChange={setBuyerId}
        onBuyerNameChange={setBuyerName}
        onBuyerPhoneChange={setBuyerPhone}
        onBuyerMobileChange={setBuyerMobile}
        onBuyerAddressChange={setBuyerAddress}
        onBuyerDescriptionChange={setBuyerDescription}
        onPreviousBalanceChange={setPreviousBalance}
        onReloadContacts={() => void loadAll()}
      />

      <InvoiceLineTable
        lines={lines}
        products={products}
        currency={initialInvoice?.currency ?? 'IRR'}
        onLineChange={handleLineChange}
        onAddLine={handleAddLine}
        onRemoveLine={handleRemoveLine}
      />

      <InvoiceTotalsCard
        gross={totals.gross}
        discount={totals.discount}
        tax={totals.tax}
        cartons={totals.cartons}
        netInvoice={totals.netInvoice}
        totalPayable={totals.totalPayable}
        previousBalance={previousBalance}
        freightCharges={freightCharges}
        paidAdvance={paidAdvance}
        onFreightChange={setFreightCharges}
        onPaidAdvanceChange={setPaidAdvance}
      />

      <InvoiceFooterCard
        deliverer={deliverer}
        issuerCode={issuerCode}
        onDelivererChange={setDeliverer}
        onIssuerCodeChange={setIssuerCode}
      />

      <InvoiceStickyActions
        onCancel={onClose}
        onPrintPreview={onPrintPreview ?? (() => {})}
        onIssue={handleIssue}
        busy={busy}
        isEditing={isEditing}
      />
    </div>
  );
}
