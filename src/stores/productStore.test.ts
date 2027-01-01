import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useProductStore, DEFAULT_PRODUCT_CATEGORIES } from './productStore';
import * as productIpc from '@/lib/ipc/product';
import type { Product } from '@/types/product';

vi.mock('@/lib/ipc/product', () => ({
  listProducts: vi.fn(),
  getProduct: vi.fn(),
  createProduct: vi.fn(),
  updateProduct: vi.fn(),
  deleteProduct: vi.fn(),
}));

const ipc = vi.mocked(productIpc);

const product: Product = {
  id: 'p1',
  name: 'تست کالا',
  sku: 'S1',
  category: 'goods',
  sale_price_minor: 10000,
  purchase_price_minor: 8000,
  currency: 'IRR',
  income_account_id: 'a1',
  expense_account_id: 'a2',
  description: null,
  is_active: true,
  created_at: '2026-01-01',
  updated_at: '2026-01-01',
};

beforeEach(() => {
  vi.clearAllMocks();
  useProductStore.setState({ products: [], current: null, loading: false, error: '' });
});

describe('useProductStore', () => {
  it('loadAll loads products via ipc and clears error', async () => {
    ipc.listProducts.mockResolvedValue([product]);
    await useProductStore.getState().loadAll();
    expect(ipc.listProducts).toHaveBeenCalledTimes(1);
    expect(useProductStore.getState().products).toEqual([product]);
    expect(useProductStore.getState().loading).toBe(false);
    expect(useProductStore.getState().error).toBe('');
  });

  it('loadAll sets error and stops loading when ipc fails', async () => {
    ipc.listProducts.mockRejectedValue(new Error('down'));
    await useProductStore.getState().loadAll();
    expect(useProductStore.getState().error).toBe('Error: down');
    expect(useProductStore.getState().loading).toBe(false);
    expect(useProductStore.getState().products).toEqual([]);
  });

  it('loadOne sets current product', async () => {
    ipc.getProduct.mockResolvedValue(product);
    await useProductStore.getState().loadOne('p1');
    expect(ipc.getProduct).toHaveBeenCalledWith('p1');
    expect(useProductStore.getState().current).toEqual(product);
  });

  it('create appends product and calls ipc', async () => {
    ipc.createProduct.mockResolvedValue(product);
    const created = await useProductStore.getState().create({
      name: 'تست کالا',
      category: 'goods',
      sale_price_minor: 10000,
      purchase_price_minor: 8000,
      currency: 'IRR',
    });
    expect(ipc.createProduct).toHaveBeenCalledTimes(1);
    expect(created).toEqual(product);
    expect(useProductStore.getState().products).toEqual([product]);
    expect(useProductStore.getState().current).toEqual(product);
  });

  it('update replaces matching product', async () => {
    ipc.listProducts.mockResolvedValue([product]);
    await useProductStore.getState().loadAll();
    const updated: Product = { ...product, name: 'تست کالا ویرایش شده', sale_price_minor: 12000 };
    ipc.updateProduct.mockResolvedValue(updated);
    await useProductStore
      .getState()
      .update({ id: 'p1', name: updated.name, sale_price_minor: 12000 });
    expect(useProductStore.getState().products).toEqual([updated]);
    expect(useProductStore.getState().current).toEqual(updated);
  });

  it('remove deletes product and clears current if removed', async () => {
    ipc.listProducts.mockResolvedValue([product]);
    await useProductStore.getState().loadAll();
    useProductStore.getState().setCurrent(product);
    ipc.deleteProduct.mockResolvedValue(undefined);
    await useProductStore.getState().remove('p1');
    expect(useProductStore.getState().products).toEqual([]);
    expect(useProductStore.getState().current).toBeNull();
  });

  it('DEFAULT_PRODUCT_CATEGORIES defines goods (کالا) and service (خدمات)', () => {
    expect(DEFAULT_PRODUCT_CATEGORIES).toEqual([
      { value: 'goods', label: 'کالا' },
      { value: 'service', label: 'خدمات' },
    ]);
  });
});
