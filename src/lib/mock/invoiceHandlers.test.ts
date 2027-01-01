import { describe, it, expect } from 'vitest';
import { handleMockInvoiceCommand } from './invoiceHandlers';
import type { Invoice } from '@/types/invoice';

const createInput = (productId?: string | null) => ({
  date: '2026-12-24',
  due_date: '2026-12-24',
  buyerName: 'تست',
  currency: 'IRR',
  lines: [
    {
      description: 'کالای تست',
      quantity: 2,
      unit_price_minor: 1000,
      product_id: productId ?? null,
    },
  ],
});

describe('invoice mock product_id', () => {
  it('persists product_id on create and update', async () => {
    const created = (await handleMockInvoiceCommand('create_invoice', {
      input: createInput('p1'),
    })) as Invoice;

    expect(created.lines[0].product_id).toBe('p1');

    const updated = (await handleMockInvoiceCommand('update_invoice', {
      input: {
        id: created.id,
        lines: [
          {
            description: 'کالای تست',
            quantity: 2,
            unit_price_minor: 1000,
            product_id: 'p1',
          },
        ],
      },
    })) as Invoice;

    expect(updated.lines[0].product_id).toBe('p1');
  });

  it('keeps a null product_id when no product is selected', async () => {
    const created = (await handleMockInvoiceCommand('create_invoice', {
      input: createInput(),
    })) as Invoice;

    expect(created.lines[0].product_id).toBeNull();
  });
});
