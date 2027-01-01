import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LicenseEntryScreenProps {
  onValidate: (key: string) => void;
  prefilledKey?: string;
}

export default function LicenseEntryScreen({ onValidate, prefilledKey }: LicenseEntryScreenProps) {
  const [key, setKey] = useState(prefilledKey || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (prefilledKey) {
      setKey(prefilledKey);
      setLoading(true);
      const timer = setTimeout(() => {
        onValidate(prefilledKey);
        setLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [prefilledKey, onValidate]);

  function formatKey(val: string) {
    const clean = val.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    return clean.match(/.{1,4}/g)?.join('-') || clean;
  }

  function handleChange(value: string) {
    const formatted = formatKey(value);
    setKey(formatted);
    setError('');
  }

  function handleSubmit() {
    if (!key.replace(/-/g, '').length) {
      setError('کلید لایسنس را وارد کنید');
      return;
    }
    setLoading(true);
    setError('');
    onValidate(key);
    // Loading state will be managed by parent or reset after timeout
    setTimeout(() => setLoading(false), 2000);
  }

  return (
    <div className="mx-auto max-w-[560px] px-[var(--gutter-mobile)] py-[var(--space-10)] text-center">
      <h1 className="text-[var(--text-h1)] mb-[var(--space-2)]">فعالسازی لایسنس</h1>
      <p className="text-[var(--color-text-secondary)] mb-[var(--space-8)] text-[var(--text-body-sm)]">
        کلید لایسنس را از فروشنده یا ایمیل خرید دریافت کرده‌اید.
      </p>

      <div className="mb-[var(--space-6)] text-start">
        <Label
          htmlFor="license-key"
          className="mb-[var(--space-2)] block text-[var(--text-body-sm)]"
        >
          کلید لایسنس
        </Label>
        <Input
          id="license-key"
          dir="ltr"
          value={key}
          onChange={e => handleChange(e.target.value)}
          placeholder="XXXX-XXXX-XXXX-XXXX"
          className="h-13 font-mono tracking-[0.05em] text-[var(--text-body)]"
          style={{ fontFamily: 'var(--font-family-mono)', letterSpacing: '0.05em' }}
          aria-invalid={!!error}
          aria-describedby={error ? 'license-error' : undefined}
        />
        {error && (
          <p
            id="license-error"
            className="mt-[var(--space-1)] text-[var(--text-body-sm)] text-[var(--color-danger-700)]"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>

      <Button
        size="lg"
        onClick={handleSubmit}
        disabled={loading}
        className="w-full"
        style={{ height: '52px' }}
      >
        {loading ? 'در حال ارسال…' : 'فعالسازی'}
      </Button>

      <p className="mt-[var(--space-6)] text-[var(--text-caption)] text-[var(--color-text-muted)]">
        کلید ندارید؟{' '}
        <span className="text-[var(--color-text-link)] cursor-pointer">با ما تماس بگیرید</span>
      </p>
    </div>
  );
}
