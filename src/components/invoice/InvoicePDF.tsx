import { Document, Font, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import vazirmatnUrl from '@fontsource-variable/vazirmatn/files/vazirmatn-arabic-wght-normal.woff2?url';
import { formatMoney, formatMoneyPlain } from '@/lib/formatMoney';
import type { Invoice, InvoiceLine } from '@/types';

// D-074: register the app's Vazirmatn variable font so Persian text renders in
// exported PDFs. The fontsource package ships WOFF2; fontkit (used by
// @react-pdf/renderer) loads it directly.
Font.register({ family: 'Vazirmatn', src: vazirmatnUrl });

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Vazirmatn',
    fontSize: 10,
    lineHeight: 1.4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    borderBottom: '1 solid #333',
    paddingBottom: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111',
  },
  invoiceNumber: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  meta: {
    textAlign: 'right',
    fontSize: 9,
    color: '#444',
  },
  metaLabel: {
    fontWeight: 'bold',
  },
  statusBadge: {
    padding: '4 8',
    borderRadius: 4,
    fontSize: 8,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginTop: 10,
  },
  statusPaid: { backgroundColor: '#d4edda', color: '#155724' },
  statusSent: { backgroundColor: '#cce5ff', color: '#004085' },
  statusCancelled: { backgroundColor: '#f8d7da', color: '#721c24' },
  statusDraft: { backgroundColor: '#e2e3e5', color: '#383d41' },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#333',
    marginBottom: 6,
  },
  address: {
    fontSize: 9,
    color: '#444',
    lineHeight: 1.5,
  },
  table: {
    width: '100%',
    borderWidth: 0.5,
    borderColor: '#ddd',
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#111',
    color: 'white',
    padding: '8 4',
    fontSize: 8,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: '#eee',
    padding: '6 4',
    fontSize: 9,
  },
  colDesc: { width: '34%', paddingRight: 8 },
  colQty: { width: '10%', textAlign: 'right', paddingRight: 8 },
  colPrice: { width: '16%', textAlign: 'right', paddingRight: 8, fontFamily: 'Courier' },
  colDiscount: { width: '10%', textAlign: 'center', paddingRight: 8 },
  colTax: { width: '10%', textAlign: 'center', paddingRight: 8 },
  colTotal: {
    width: '16%',
    textAlign: 'right',
    paddingRight: 8,
    fontFamily: 'Courier',
    fontWeight: 'bold',
  },
  totals: {
    width: '55%',
    marginLeft: 'auto',
    fontSize: 9,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  totalRowBold: {
    fontWeight: 'bold',
    fontSize: 11,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 8,
    marginTop: 4,
  },
  notes: {
    marginTop: 30,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    fontSize: 9,
    color: '#444',
  },
  footer: {
    marginTop: 40,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
    color: '#888',
  },
});

function getStatusStyle(status: string) {
  switch (status) {
    case 'paid':
      return styles.statusPaid;
    case 'sent':
      return styles.statusSent;
    case 'cancelled':
      return styles.statusCancelled;
    default:
      return styles.statusDraft;
  }
}

interface InvoiceDocumentProps {
  invoice: Invoice;
  lines: InvoiceLine[];
  currency: string;
  exponent: number;
}

export function InvoiceDocument({ invoice, lines, currency, exponent }: InvoiceDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>{invoice.number}</Text>
          </View>
          <View style={styles.meta}>
            <Text>
              <Text style={styles.metaLabel}>Date: </Text>
              {invoice.date}
            </Text>
            <Text>
              <Text style={styles.metaLabel}>Due: </Text>
              {invoice.due_date}
            </Text>
            <Text style={[styles.statusBadge, getStatusStyle(invoice.status)]}>
              {invoice.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>From</Text>
            <Text style={styles.address}>
              Your Company Name
              {'\n'}123 Business Street
              {'\n'}City, State 12345
            </Text>
          </View>
          <View style={[styles.section, { textAlign: 'right' }]}>
            <Text style={styles.sectionTitle}>Bill To</Text>
            <Text style={styles.address}>
              {invoice.buyerName}
              {invoice.buyerAddress ? `\n${invoice.buyerAddress}` : ''}
              {invoice.buyerDescription ? `\n${invoice.buyerDescription}` : ''}
            </Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colDesc}>Description</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colPrice}>Unit Price</Text>
            <Text style={styles.colDiscount}>Disc %</Text>
            <Text style={styles.colTax}>Tax %</Text>
            <Text style={styles.colTotal}>Total</Text>
          </View>
          {lines.map(line => (
            <View key={line.id} style={styles.tableRow}>
              <Text style={styles.colDesc}>{line.description}</Text>
              <Text style={styles.colQty}>{line.quantity}</Text>
              <Text style={styles.colPrice}>
                {formatMoneyPlain(line.unit_price_minor, exponent)} {currency}
              </Text>
              <Text style={styles.colDiscount}>{line.discount_rate}%</Text>
              <Text style={styles.colTax}>{line.tax_rate}%</Text>
              <Text style={styles.colTotal}>
                {formatMoney(line.line_total_minor, currency, exponent)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text>Subtotal</Text>
            <Text>{formatMoney(invoice.subtotal_minor, currency, exponent)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Discount</Text>
            <Text>{formatMoney(invoice.discount_total_minor, currency, exponent)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Tax</Text>
            <Text>{formatMoney(invoice.tax_total_minor, currency, exponent)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Freight</Text>
            <Text>{formatMoney(invoice.freightChargesMinor, currency, exponent)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Net invoice</Text>
            <Text>{formatMoney(invoice.net_invoice_minor, currency, exponent)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Previous balance</Text>
            <Text>{formatMoney(invoice.previousBalanceMinor, currency, exponent)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Paid advance</Text>
            <Text>{formatMoney(invoice.paidAdvanceMinor, currency, exponent)}</Text>
          </View>
          <View style={[styles.totalRow, styles.totalRowBold]}>
            <Text>Total payable</Text>
            <Text>{formatMoney(invoice.total_payable_minor, currency, exponent)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Amount paid</Text>
            <Text>{formatMoney(invoice.amount_paid_minor, currency, exponent)}</Text>
          </View>
          <View style={[styles.totalRow, styles.totalRowBold]}>
            <Text>Amount due</Text>
            <Text>{formatMoney(invoice.amount_due_minor, currency, exponent)}</Text>
          </View>
        </View>

        {invoice.notes && (
          <View style={styles.notes}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text>{invoice.notes}</Text>
          </View>
        )}

        <View style={styles.footer}>
          <Text>Generated by SHAHRASP</Text>
          <Text>{new Date().toLocaleDateString()}</Text>
        </View>
      </Page>
    </Document>
  );
}

export default InvoiceDocument;
