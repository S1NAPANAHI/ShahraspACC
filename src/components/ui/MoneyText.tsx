import { formatMoneyPlain, toPersianDigits } from '@/lib/formatMoney';

export type MoneyTone = 'default' | 'debit' | 'credit' | 'positive' | 'negative';

export interface MoneyTextProps {
  minor: number;
  exponent: number;
  digits?: 'fa' | 'en';
  tone?: MoneyTone;
  unit?: string;
  className?: string;
  title?: string;
}

export default function MoneyText({
  minor,
  exponent,
  digits = 'fa',
  tone = 'default',
  unit,
  className,
  title,
}: MoneyTextProps) {
  const raw = formatMoneyPlain(minor, exponent, 'en-US');
  const number = digits === 'fa' ? toPersianDigits(raw) : raw;
  return (
    <span
      className={['money', tone !== 'default' ? tone : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      data-dir={tone === 'default' ? undefined : tone}
      title={title}
    >
      <span dir="ltr" className="money__value">
        {number}
      </span>
      {unit ? <span className="money__unit"> {unit}</span> : null}
    </span>
  );
}
