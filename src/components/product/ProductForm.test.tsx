import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ProductForm from './ProductForm';
import type { Product } from '@/types/product';

const accounts = [
  { id: 'a1', code: '4100', name: 'درآمغ فروش' },
  { id: 'a2', code: '5100', name: 'هزینه خرید' },
];

describe('ProductForm', () => {
  it('shows required-field errors and does not save on invalid submit', () => {
    const onSave = vi.fn();
    render(<ProductForm accounts={accounts} onSave={onSave} onCancel={() => {}} />);
    fireEvent.click(screen.getByText('ثبت محصول/خدمت'));
    expect(screen.getByText('نام محصول/خدمت الزامی است')).toBeTruthy();
    expect(screen.getByText('حساب درآمد الزامی است')).toBeTruthy();
    expect(screen.getByText('حساب هزینه الزامی است')).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('calls onSave with normalized input on valid submit (create mode)', () => {
    const onSave = vi.fn();
    render(<ProductForm accounts={accounts} onSave={onSave} onCancel={() => {}} />);
    fireEvent.change(screen.getByLabelText(/نام محصول/), { target: { value: 'کالا تست' } });
    fireEvent.change(screen.getByLabelText(/حساب درآمد/), { target: { value: 'a1' } });
    fireEvent.change(screen.getByLabelText(/حساب هزینه/), { target: { value: 'a2' } });
    fireEvent.click(screen.getByText('ثبت محصول/خدمت'));
    expect(onSave).toHaveBeenCalledTimes(1);
    const saved = onSave.mock.calls[0][0];
    expect(saved.name).toBe('کالا تست');
    expect(saved.category).toBe('goods');
    expect(saved.currency).toBe('IRR');
    expect(saved.income_account_id).toBe('a1');
    expect(saved.expense_account_id).toBe('a2');
    expect(saved.is_active).toBe(true);
    expect(saved.id).toBeUndefined();
  });

  it('pre-fills and saves in edit mode', () => {
    const onSave = vi.fn();
    const product: Product = {
      id: 'p1',
      name: 'کالا قدیمی',
      sku: 'OLD-1',
      category: 'service',
      sale_price_minor: 20000,
      purchase_price_minor: 15000,
      currency: 'IRR',
      income_account_id: 'a1',
      expense_account_id: 'a2',
      description: 'توضیحات قدیمی',
      is_active: false,
      created_at: '2026-01-01',
      updated_at: '2026-01-01',
    };
    render(
      <ProductForm product={product} accounts={accounts} onSave={onSave} onCancel={() => {}} />
    );
    expect(screen.getByDisplayValue('کالا قدیمی')).toBeTruthy();
    expect(screen.getByDisplayValue('OLD-1')).toBeTruthy();
    fireEvent.click(screen.getByText('ذخیره تغییرات'));
    expect(onSave).toHaveBeenCalledTimes(1);
    const saved = onSave.mock.calls[0][0];
    expect(saved.id).toBe('p1');
    expect(saved.is_active).toBe(false);
  });
});
