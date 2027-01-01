import SelectField, { type SelectOption } from './SelectField';

export interface ContactSelectProps {
  id?: string;
  label?: string;
  value: string;
  contacts: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}

export default function ContactSelect({
  id = 'contact-select',
  label = 'مخاطب',
  value,
  contacts,
  onChange,
  placeholder = 'انتخاب مخاطب…',
  error,
  disabled,
  required,
}: ContactSelectProps) {
  return (
    <SelectField
      id={id}
      label={label}
      value={value}
      options={contacts}
      onChange={onChange}
      placeholder={placeholder}
      error={error}
      disabled={disabled}
      required={required}
    />
  );
}
