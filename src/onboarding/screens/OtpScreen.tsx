import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toFaDigits } from '../utils/digits';

interface OtpScreenProps {
  phone: string;
  onVerify: (code: string) => void;
  onResend: () => void;
  onChangeNumber: () => void;
}

export default function OtpScreen({ phone, onVerify, onResend, onChangeNumber }: OtpScreenProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(59);
  const [error, setError] = useState('');
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    countdownRef.current = setInterval(() => {
      setCountdown(c => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  const focusInput = useCallback((index: number) => {
    refs.current[index]?.focus();
  }, []);

  function handleChange(index: number, value: string) {
    const v = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = v;
    setDigits(next);
    setError('');
    if (v && index < 5) focusInput(index + 1);
    if (next.every(d => d)) onVerify(next.join(''));
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      focusInput(index - 1);
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (text.length === 6) {
      setDigits(text.split(''));
      onVerify(text);
    }
  }

  const formattedPhone = phone.replace(/(\d{4})(\d{3})(\d{4})/, '$1 $2 $3');

  return (
    <div className="mx-auto max-w-[560px] px-[var(--gutter-mobile)] py-[var(--space-10)] text-center">
      <Button
        variant="ghost"
        size="sm"
        className="mb-[var(--space-4)] justify-end min-h-[48px] min-w-[48px]"
        onClick={onChangeNumber}
      >
        تغییر شماره ←
      </Button>

      <h1 className="text-[var(--text-h1)] mb-[var(--space-2)]">کد تأیید</h1>
      <p className="text-[var(--color-text-secondary)] mb-[var(--space-8)] text-[var(--text-body-sm)]">
        کد ۶ رقمی به شمارهٔ {toFaDigits(formattedPhone)} ارسال شد.
      </p>

      <div
        className="flex gap-[var(--space-2)] justify-center mb-[var(--space-8)]"
        dir="ltr"
        role="group"
        aria-label="کد ۶ رقمی"
      >
        {digits.map((d, i) => (
          <Input
            key={i}
            ref={el => {
              refs.current[i] = el;
            }}
            type="tel"
            inputMode="numeric"
            maxLength={1}
            value={d}
            onChange={e => handleChange(i, e.target.value)}
            onKeyDown={e => handleKeyDown(i, e)}
            onPaste={handlePaste}
            autoComplete="one-time-code"
            className="w-[44px] h-[52px] text-center text-[var(--text-h2)]"
            aria-label={`رقم ${i + 1}`}
          />
        ))}
      </div>

      {error && (
        <p
          className="mb-[var(--space-4)] text-[var(--text-body-sm)] text-[var(--color-danger-700)]"
          role="alert"
        >
          {error}
        </p>
      )}

      <p className="mb-[var(--space-8)] text-[var(--text-body-sm)] text-[var(--color-text-secondary)]">
        کد را دریافت نکردید؟{' '}
        {countdown > 0 ? (
          <span>ارسال مجدد ({toFaDigits(countdown)})</span>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setCountdown(59);
              onResend();
            }}
            className="text-[var(--color-text-link)]"
          >
            ارسال مجدد
          </Button>
        )}
      </p>

      <Button
        size="lg"
        onClick={() => onVerify(digits.join(''))}
        disabled={digits.some(d => !d)}
        className="w-full"
        style={{ height: '52px' }}
      >
        تأیید و ادامه
      </Button>
    </div>
  );
}
