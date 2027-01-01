import SelectField, { type SelectOption } from '@/components/forms/SelectField';
import type { ExpenseCategory } from '@/types/expense';

export interface ExpenseCategorySelectProps {
  id?: string;
  label?: string;
  value: string;
  categories?: ExpenseCategory[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}

export default function ExpenseCategorySelect({
  id = 'expense-category-select',
  label = 'دسته‌بندی',
  value,
  categories = [],
  onChange,
  placeholder = 'انتخاب دسته‌بندی…',
  error,
  disabled,
  required,
}: ExpenseCategorySelectProps) {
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
