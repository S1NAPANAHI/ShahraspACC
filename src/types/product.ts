export type ProductType = 'goods' | 'service';

export interface ProductCategory {
  value: ProductType;
  label: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string | null;
  category: ProductType;
  sale_price_minor: number; // integer minor units (e.g. toman), never float
  purchase_price_minor: number; // integer minor units
  currency: string;
  income_account_id: string | null; // revenue account used on sale
  expense_account_id: string | null; // expense account used on purchase
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateProductInput {
  name: string;
  sku?: string | null;
  category: ProductType;
  sale_price_minor: number;
  purchase_price_minor: number;
  currency: string;
  income_account_id?: string | null;
  expense_account_id?: string | null;
  description?: string | null;
  is_active?: boolean;
}

export interface UpdateProductInput {
  id: string;
  name?: string;
  sku?: string | null;
  category?: ProductType;
  sale_price_minor?: number;
  purchase_price_minor?: number;
  currency?: string;
  income_account_id?: string | null;
  expense_account_id?: string | null;
  description?: string | null;
  is_active?: boolean;
}
