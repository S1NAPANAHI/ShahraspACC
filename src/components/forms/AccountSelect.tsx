import SelectField, { type SelectOption } from './SelectField';

export interface AccountSelectProps {
  id?: string;
  label?: string;
  value: string;
  accounts: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}

export default function AccountSelect({
  id = 'account-select',
  label = 'حساب',
  value,
  accounts,
  onChange,
  placeholder = 'انتخاب حساب…',
  error,
  disabled,
  required,
}: AccountSelectProps) {
  return (
    <SelectField
      id={id}
      label={label}
      value={value}
      options={accounts}
      onChange={onChange}
      placeholder={placeholder}
      error={error}
      disabled={disabled}
      required={required}
    />
  );
}
