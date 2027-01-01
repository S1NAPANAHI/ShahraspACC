import SelectField, { type SelectOption } from '@/components/forms/SelectField';
import type { ProductCategory } from '@/types/product';

export interface ProductCategorySelectProps {
  id?: string;
  label?: string;
  value: string;
  categories?: ProductCategory[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}

export default function ProductCategorySelect({
  id = 'product-category-select',
  label = 'دسته‌بندی کالا/خدمت',
  value,
  categories = [],
  onChange,
  placeholder = 'انتخاب دسته‌بندی…',
  error,
  disabled,
  required,
}: ProductCategorySelectProps) {
  const options: SelectOption[] = categories.length
    ? categories.map(c => ({ value: c.value, label: c.label }))
    : [];

  return (
    <SelectField
      id={id}
      label={label}
      value={value}
      options={options}
      onChange={onChange}
      placeholder={placeholder}
      error={error}
      disabled={disabled}
      required={required}
    />
  );
}
