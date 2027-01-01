import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

interface SignupScreenProps {
  onSubmit: (phone: string, name: string, business: string) => void;
}

export default function SignupScreen({ onSubmit }: SignupScreenProps) {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validateField(field: string, value: string): string {
    switch (field) {
      case 'phone': {
        const p = value.replace(/\D/g, '');
        if (p.length < 10) return 'شماره موبایل معتبر وارد کنید (مثال: ۰۹۱۲۳۴۵۶۷۸۹)';
        return '';
      }
      case 'name':
        if (!value.trim()) return 'نام و نام خانوادگی الزامی است';
        return '';
      case 'terms':
        if (!value) return 'پذیرش قوانین الزامی است';
        return '';
      default:
        return '';
    }
  }

  function handlePhoneChange(value: string) {
    setPhone(value);
    const error = validateField('phone', value);
    setErrors(prev => ({ ...prev, phone: error }));
  }

  function handleNameChange(value: string) {
    setName(value);
    const error = validateField('name', value);
    setErrors(prev => ({ ...prev, name: error }));
  }

  function handleBusinessChange(value: string) {
    setBusiness(value);
  }

  function handleTermsChange(checked: boolean) {
    setTerms(checked);
    const error = validateField('terms', checked.toString());
    setErrors(prev => ({ ...prev, terms: error }));
  }

  function handleSubmit() {
    const phoneError = validateField('phone', phone);
    const nameError = validateField('name', name);
    const termsError = validateField('terms', terms.toString());

    const newErrors = { phone: phoneError, name: nameError, terms: termsError };
    setErrors(newErrors);

    if (phoneError || nameError || termsError) return;

    onSubmit(phone, name, business);
  }

  return (
    <div className="mx-auto max-w-[560px] px-[var(--gutter-mobile)] py-[var(--space-10)]">
      <Button
        variant="ghost"
        size="sm"
        className="mb-[var(--space-4)] justify-start min-h-[48px] min-w-[48px]"
      >
        ← بازگشت
      </Button>

      <h1 className="text-[var(--text-h1)] mb-[var(--space-2)]">ایجاد حساب</h1>
      <p className="text-[var(--color-text-secondary)] mb-[var(--space-8)] text-[var(--text-body-sm)]">
        برای ذخیرهٔ تنظیمات و ادامه
      </p>

      <div className="space-y-[var(--space-5)]">
        <div>
          <Label
            htmlFor="signup-phone"
            className="mb-[var(--space-2)] block text-[var(--text-body-sm)]"
          >
            شماره موبایل
          </Label>
          <Input
            id="signup-phone"
            dir="ltr"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹"
            value={phone}
            onChange={e => handlePhoneChange(e.target.value)}
            className="h-13"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
          />
          {errors.phone && (
            <p
              id="phone-error"
              className="mt-[var(--space-1)] text-[var(--text-body-sm)] text-[var(--color-danger-700)]"
              role="alert"
            >
              {errors.phone}
            </p>
          )}
        </div>

        <div>
          <Label
            htmlFor="signup-name"
            className="mb-[var(--space-2)] block text-[var(--text-body-sm)]"
          >
            نام و نام خانوادگی
          </Label>
          <Input
            id="signup-name"
            placeholder="علی رضایی"
            value={name}
            onChange={e => handleNameChange(e.target.value)}
            className="h-13"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
          />
          {errors.name && (
            <p
              id="name-error"
              className="mt-[var(--space-1)] text-[var(--text-body-sm)] text-[var(--color-danger-700)]"
              role="alert"
            >
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <Label
            htmlFor="signup-business"
            className="mb-[var(--space-2)] block text-[var(--text-body-sm)]"
          >
            نام کسبوکار (اختیاری)
          </Label>
          <Input
            id="signup-business"
            placeholder="فروشگاه رضایی"
            value={business}
            onChange={e => handleBusinessChange(e.target.value)}
            className="h-13"
          />
        </div>

        <Label className="flex items-center gap-[var(--space-2)] cursor-pointer">
          <Checkbox
            checked={terms}
            onCheckedChange={handleTermsChange}
            className="size-4"
            aria-invalid={!!errors.terms}
          />
          <span className="text-[var(--text-body-sm)]">قوانین و شرایط را می‌پذیرم</span>
        </Label>
        {errors.terms && (
          <p
            className="ms-10 text-[var(--text-body-sm)] text-[var(--color-danger-700)]"
            role="alert"
          >
            {errors.terms}
          </p>
        )}

        <Button size="lg" onClick={handleSubmit} className="w-full" style={{ height: '52px' }}>
          دریافت کد تأیید
        </Button>
      </div>

      <p className="mt-[var(--space-6)] text-center text-[var(--text-caption)] text-[var(--color-text-link)]">
        حساب دارید؟ وارد شوید
      </p>
    </div>
  );
}
