import { create } from 'zustand';
import type {
  Product,
  CreateProductInput,
  UpdateProductInput,
  ProductCategory,
} from '@/types/product';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '@/lib/ipc/product';

interface ProductState {
  products: Product[];
  current: Product | null;
  loading: boolean;
  error: string;
  loadAll: () => Promise<void>;
  loadOne: (id: string) => Promise<void>;
  create: (input: CreateProductInput) => Promise<Product>;
  update: (input: UpdateProductInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
  setCurrent: (product: Product | null) => void;
  setError: (message: string) => void;
  clearError: () => void;
}

export const DEFAULT_PRODUCT_CATEGORIES: ProductCategory[] = [
  { value: 'goods', label: 'کالا' },
  { value: 'service', label: 'خدمات' },
];

export const useProductStore = create<ProductState>(set => ({
  products: [],
  current: null,
  loading: false,
  error: '',

  loadAll: async () => {
    set({ loading: true, error: '' });
    try {
      const products = await listProducts();
      set({ products, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  loadOne: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      const product = await getProduct(id);
      set({ current: product ?? null, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  create: async input => {
    set({ loading: true, error: '' });
    try {
      const product = await createProduct(input);
      set(state => ({
        products: [...state.products, product],
        current: product,
        loading: false,
      }));
      return product;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  update: async input => {
    set({ loading: true, error: '' });
    try {
      const product = await updateProduct(input);
      set(state => ({
        products: state.products.map(p => (p.id === product.id ? product : p)),
        current: state.current?.id === product.id ? product : state.current,
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  remove: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      await deleteProduct(id);
      set(state => ({
        products: state.products.filter(p => p.id !== id),
        current: state.current?.id === id ? null : state.current,
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  setCurrent: product => set({ current: product }),
  setError: message => set({ error: message }),
  clearError: () => set({ error: '' }),
}));
