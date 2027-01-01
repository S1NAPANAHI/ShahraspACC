import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import InvoiceLineTable from './InvoiceLineTable';
import type { Product } from '@/types/product';

const products: Product[] = [
  {
    id: 'p1',
    name: 'کالای فلز',
    sku: 'F-1',
    category: 'goods',
    sale_price_minor: 150000,
    purchase_price_minor: 100000,
    currency: 'IRR',
    income_account_id: null,
    expense_account_id: null,
    description: null,
    is_active: true,
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
  },
  {
    id: 'p2',
    name: 'کالای یورویی',
    sku: 'D-1',
    category: 'goods',
    sale_price_minor: 999,
    purchase_price_minor: 500,
    currency: 'EUR',
    income_account_id: null,
    expense_account_id: null,
    description: null,
    is_active: true,
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
  },
];

const baseLine = {
  id: 'line1',
  description: 'توضیح اول',
  cartons: 1,
  quantity: 2,
  unit: 'عدد',
  unitPriceMinor: 500,
  taxRate: 0,
  discountRate: 0,
  productId: null as string | null,
};

const renderTable = (overrides: Partial<typeof baseLine> = {}) => {
  const onLineChange = vi.fn();
  render(
    <InvoiceLineTable
      lines={[{ ...baseLine, ...overrides }]}
      products={products}
      currency="IRR"
      onLineChange={onLineChange}
      onAddLine={() => {}}
      onRemoveLine={() => {}}
    />
  );
  return onLineChange;
};

const productSelect = () => screen.getByLabelText(/محصول ردیف 1/);

describe('InvoiceLineTable product picker', () => {
  it('fills description and price when an IRR product is selected', () => {
    const onLineChange = renderTable();
    fireEvent.change(productSelect(), { target: { value: 'p1' } });
    expect(onLineChange).toHaveBeenCalledWith('line1', {
      productId: 'p1',
      description: 'کالای فلز',
      unitPriceMinor: 150000,
    });
  });

  it('leaves the price unchanged for a non-IRR product', () => {
    const onLineChange = renderTable();
    fireEvent.change(productSelect(), { target: { value: 'p2' } });
    expect(onLineChange).toHaveBeenCalledWith('line1', {
      productId: 'p2',
      description: 'کالای یورویی',
      unitPriceMinor: 500,
    });
  });

  it('explains why a non-IRR product does not change the price', () => {
    renderTable({ productId: 'p2', description: 'کالای یورویی', unitPriceMinor: 500 });
    expect(screen.getByText(/قیمت محصول به EUR است/)).toBeTruthy();
  });

  it('clears the product without touching description or price', () => {
    const onLineChange = renderTable({
      productId: 'p1',
      description: 'کالای فلز',
      unitPriceMinor: 150000,
    });
    fireEvent.change(productSelect(), { target: { value: '' } });
    expect(onLineChange).toHaveBeenCalledWith('line1', { productId: null });
  });

  it('offers the current product when it is missing from the catalog', () => {
    renderTable({ productId: 'p-missing' });
    expect(screen.getByRole('option', { name: 'محصول p-missing' })).toBeTruthy();
  });
});
