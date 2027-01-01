import { invoke } from './invoke';
import type { Product, CreateProductInput, UpdateProductInput } from '@/types/product';

/**
 * Product Tauri command wrappers.
 *
 * Contract (backend: commands/product.rs + domain/product.rs):
 *   list_products        -> Product[]
 *   get_product { id }   -> Product | null
 *   create_product input -> Product
 *   update_product input -> Product
 *   delete_product { id } -> void
 *
 * All calls go through Tauri `invoke` — no localStorage (tasking constraint).
 */

export async function listProducts(): Promise<Product[]> {
  return invoke<Product[]>('list_products');
}

export async function getProduct(id: string): Promise<Product | null> {
  return invoke<Product | null>('get_product', { id });
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  return invoke<Product>('create_product', input as unknown as Record<string, unknown>);
}

export async function updateProduct(input: UpdateProductInput): Promise<Product> {
  return invoke<Product>('update_product', input as unknown as Record<string, unknown>);
}

export async function deleteProduct(id: string): Promise<void> {
  return invoke<void>('delete_product', { id });
}
