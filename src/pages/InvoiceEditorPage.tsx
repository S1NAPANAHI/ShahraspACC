import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useInvoiceStore } from '@/stores/invoiceStore';
import { useAccountsStore } from '@/stores/accountsStore';
import InvoiceEditor from '@/components/invoice/InvoiceEditor';
import InvoicePreview from '@/components/invoice/InvoicePreview';
import InvoicePrintSheet from '@/components/invoice/InvoicePrintSheet';
import PaymentAllocation from '@/components/invoice/PaymentAllocation';
import { notifySuccess } from '@/lib/notify';
import { generateAndDownloadInvoicePDF } from '@/lib/pdf/generateInvoicePDF';
import commonConstants from '@/components/shell/commonConstants';

type Mode = 'add' | 'view' | 'edit' | 'print';

const MODE_LABELS: Record<Mode, string> = {
  add: 'جدید',
  view: 'مشاهده',
  edit: 'ویرایش',
  print: 'چاپ',
};

export default function InvoiceEditorPage() {
  const { setCurrent, currentInvoice, loadOne, loading, error, allocatePayment } =
    useInvoiceStore();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isEditOrView = Boolean(id);
  const initialMode = location.pathname.includes('/print')
    ? 'print'
    : location.pathname.includes('/view')
      ? 'view'
      : location.pathname.includes('/edit')
        ? 'edit'
        : 'add';
  const [mode, setMode] = useState<Mode>(initialMode);
  const [showAllocation, setShowAllocation] = useState(false);

  const accounts = useAccountsStore(s => s.accounts);

  useEffect(() => {
    if (isEditOrView && id && mode !== 'add') void loadOne(id);
  }, [isEditOrView, id, mode, loadOne]);

  const invoice = currentInvoice;
  const isAdd = mode === 'add';
  const isView = mode === 'view';
  const isEdit = mode === 'edit';
  const isPrint = mode === 'print';

  const handleSwitchMode = useCallback((next: Mode) => {
    setMode(next);
    setShowAllocation(false);
  }, []);

  const handleBack = useCallback(() => {
    navigate('/invoices');
  }, [navigate]);

  const handleSave = useCallback(
    (saved: any) => {
      setCurrent(saved);
      setMode('view');
    },
    [setCurrent]
  );

  if (loading && !invoice && !isAdd) {
    return <p style={{ color: commonConstants.MUTED }}>در حال بارگذاری…</p>;
  }
  if (error) {
    return (
      <p
        style={{
          color: commonConstants.RED_TEXT,
          background: commonConstants.RED_BG,
          border: `1px solid ${commonConstants.RED_TEXT}`,
          borderRadius: '10px',
          padding: '12px 16px',
        }}
      >
        خطا: {error}
      </p>
    );
  }

  const currencyExponent = invoice
    ? (accounts.find(a => a.currency === invoice.currency)?.minor_unit_exponent ?? 2)
    : 2;

  const handlePDF = async () => {
    if (!invoice) return;
    await generateAndDownloadInvoicePDF(invoice, invoice.lines, invoice.currency, currencyExponent);
  };

  const handleAllocate = () => {
    if (invoice) setShowAllocation(true);
  };

  const handleAllocateSubmit = async (
    allocations: Array<{ journal_entry_id: string; amount_minor: number }>
  ) => {
    if (invoice) {
      const totalAllocated = allocations.reduce((sum, a) => sum + a.amount_minor, 0);
      const updated = await allocatePayment(invoice.id, totalAllocated);
      setCurrent(updated);
      notifySuccess('پرداخت تخصیص یافت');
    }
  };

  const handleCloseEditor = () => {
    setCurrent(null);
    navigate('/invoices');
  };

  const handleCloseAllocation = () => setShowAllocation(false);

  return (
    <div
      className="w-full max-w-7xl mx-auto p-4"
      dir="rtl"
      lang="fa"
      style={{ ...commonConstants.pageTextStyle }}
    >
      {/* Mode switcher (hidden in print preview) */}
      {!isPrint && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span style={{ color: '#A1A1AA', fontSize: '13px', fontWeight: '500' }}>
              نمای فاکتور:
            </span>
            {Object.entries(MODE_LABELS).map(([key, label]) => {
              const m = key as Mode;
              const active = mode === m;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSwitchMode(m)}
                  disabled={!isEditOrView && (m === 'view' || m === 'edit' || m === 'print')}
                  style={{
                    background: active ? '#F59E0B' : '#1A1D23',
                    color: active ? '#0B0C0E' : '#A1A1AA',
                    border: active ? 'none' : '1px solid rgba(255,255,255,0.10)',
                    borderRadius: '8px',
                    padding: '6px 14px',
                    fontSize: '13px',
                    fontWeight: active ? '700' : '600',
                    cursor:
                      !isEditOrView && (m === 'view' || m === 'edit' || m === 'print')
                        ? 'not-allowed'
                        : 'pointer',
                    opacity:
                      !isEditOrView && (m === 'view' || m === 'edit' || m === 'print') ? 0.5 : 1,
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
          {!isAdd && invoice && (
            <div className="flex items-center gap-2">
              <span style={{ color: '#A1A1AA', fontSize: '13px' }}>{invoice.number}</span>
              <button
                type="button"
                onClick={handleCloseEditor}
                style={{
                  background: 'transparent',
                  color: '#A1A1AA',
                  borderRadius: '8px',
                  padding: '6px 14px',
                  fontSize: '13px',
                  border: '1px solid rgba(255,255,255,0.10)',
                  cursor: 'pointer',
                }}
              >
                بازگشت به لیست
              </button>
            </div>
          )}
        </div>
      )}

      {isAdd && (
        <InvoiceEditor
          initialInvoice={undefined}
          onSave={handleSave}
          onClose={handleCloseEditor}
          onPrintPreview={() => handleSwitchMode('print')}
        />
      )}

      {invoice && isView && (
        <InvoicePreview
          invoice={invoice}
          lines={invoice.lines}
          currency={invoice.currency}
          exponent={currencyExponent}
          onClose={handleBack}
          onEdit={() => handleSwitchMode('edit')}
          onPrint={() => handleSwitchMode('print')}
          onPDF={handlePDF}
          onAllocate={handleAllocate}
        />
      )}

      {invoice && isEdit && (
        <InvoiceEditor
          initialInvoice={invoice}
          onSave={handleSave}
          onClose={handleCloseEditor}
          onPrintPreview={() => handleSwitchMode('print')}
        />
      )}

      {invoice && isPrint && (
        <InvoicePrintSheet
          invoice={invoice}
          lines={invoice.lines}
          onClose={() => handleSwitchMode('view')}
          onEdit={() => handleSwitchMode('edit')}
          onPrint={() => window.print()}
        />
      )}

      {invoice && showAllocation && !isPrint && (
        <PaymentAllocation
          invoiceId={invoice.id}
          invoiceTotalMinor={invoice.total_payable_minor}
          invoiceCurrency={invoice.currency}
          invoiceExponent={currencyExponent}
          amountDueMinor={invoice.amount_due_minor}
          onClose={handleCloseAllocation}
          onAllocate={handleAllocateSubmit}
        />
      )}
    </div>
  );
}
