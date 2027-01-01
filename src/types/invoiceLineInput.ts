/** Client-supplied invoice line; server assigns ids and totals (D-073). */
export interface InvoiceLineInput {
  description: string;
  unit_price_minor: number;
  cartons?: number | null;
  quantity?: number | null;
  unit?: string | null;
  tax_rate?: number | null;
  discount_rate?: number | null;
  currency?: string | null;
  product_id?: string | null;
}
