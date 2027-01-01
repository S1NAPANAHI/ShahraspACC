import { useSetting } from '@/components/settings/useSetting';
import MoneyText, { type MoneyTextProps, MoneyTone } from './MoneyText';

export interface SettingsMoneyTextProps {
  minor: number;
  exponent: number;
  tone?: MoneyTextProps['tone'];
  unit?: string;
  className?: string;
  title?: string;
  profileId: string;
}

export type { MoneyTextProps, MoneyTone };

export default function SettingsMoneyText({
  minor,
  exponent,
  tone,
  unit,
  className,
  title,
  profileId,
}: SettingsMoneyTextProps) {
  const persianDigits = useSetting('currency-display:persian_digits', profileId, 'true');
  const digits = persianDigits.value === 'true' ? 'fa' : 'en';
  return (
    <MoneyText
      minor={minor}
      exponent={exponent}
      digits={digits}
      tone={tone}
      unit={unit}
      className={className}
      title={title}
    />
  );
}
