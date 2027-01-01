import { pdf } from '@react-pdf/renderer';
import { InvoiceDocument } from '@/components/invoice/InvoicePDF';
import type { Invoice, InvoiceLine } from '@/types';

export async function generateInvoicePDF(
  invoice: Invoice,
  lines: InvoiceLine[],
  currency: string,
  exponent: number
): Promise<Blob> {
  const blob = await pdf(
    <InvoiceDocument invoice={invoice} lines={lines} currency={currency} exponent={exponent} />
  ).toBlob();
  return blob;
}

export function downloadInvoicePDF(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function generateAndDownloadInvoicePDF(
  invoice: Invoice,
  lines: InvoiceLine[],
  currency: string,
  exponent: number
): Promise<void> {
  const blob = await generateInvoicePDF(invoice, lines, currency, exponent);
  const filename = `invoice-${invoice.number.replace('/', '-')}.pdf`;
  downloadInvoicePDF(blob, filename);
}
