import { DEFAULT_PRODUCT_CATEGORIES } from '@/stores/productStore';
import ProductCategorySelect from './ProductCategorySelect';
import type { ProductType } from '@/types/product';

export interface ProductCategorySectionProps {
  value: ProductType;
  onChange: (value: ProductType) => void;
  error?: string;
}

export default function ProductCategorySection({
  value,
  onChange,
  error,
}: ProductCategorySectionProps) {
  return (
    <ProductCategorySelect
      id="product-category"
      label="دسته‌بندی"
      value={value}
      categories={DEFAULT_PRODUCT_CATEGORIES}
      onChange={v => onChange(v as ProductType)}
      error={error}
      required
    />
  );
}
