import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface Props {
  onComplete: (data: BusinessInfoData) => void;
  onBack: () => void;
}

interface BusinessInfoData {
  businessName: string;
}

export default function BusinessInfoScreen({ onComplete, onBack }: Props) {
  const [businessName, setBusinessName] = useState('');
  const [errors, setErrors] = useState<Partial<BusinessInfoData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const newErrors: Partial<BusinessInfoData> = {};
    if (!businessName.trim()) {
      newErrors.businessName = 'نام کسبوکار الزامی است';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      onComplete({ businessName: businessName.trim() });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)]">
      <header className="h-16 md:h-[72px] shrink-0 flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-1)] ps-[var(--gutter-mobile)] pe-[var(--gutter-mobile)] md:ps-[var(--gutter-desktop)] md:pe-[var(--gutter-desktop)]">
        <span dir="ltr" className="text-[var(--text-h3)] font-bold text-[var(--color-primary-700)]">
          SHAHRASP
        </span>
      </header>

      <main className="flex-1">
        <section className="ps-[var(--gutter-mobile)] pe-[var(--gutter-mobile)] md:ps-[var(--gutter-desktop)] md:pe-[var(--gutter-desktop)] pb-[var(--space-20)]">
          <div className="ms-auto me-auto max-w-[var(--content-max-width)]">
            {/* Stepper */}
            <div
              className="flex items-center justify-center gap-[var(--space-2)] mb-[var(--space-8)]"
              role="progressbar"
              aria-label="قدم‌های راه‌اندازی"
              aria-valuenow={1}
              aria-valuemin={1}
              aria-valuemax={3}
            >
              <div className="flex items-center gap-[var(--space-2)]">
                <span className="w-8 h-8 rounded-full bg-[var(--color-accent-bronze-500)] text-white text-[var(--text-caption)] font-semibold flex items-center justify-center">
                  ۱
                </span>
                <span className="hidden sm:block text-[var(--text-body-sm)] font-medium text-[var(--color-text-primary)]">
                  اطلاعات کسبوکار
                </span>
              </div>
              <div className="w-16 h-px bg-[var(--color-border)]" />
              <div className="flex items-center gap-[var(--space-2)]">
                <span className="w-8 h-8 rounded-full border-2 border-[var(--color-border)] text-[var(--text-caption)] font-medium flex items-center justify-center text-[var(--color-text-muted)]">
                  ۲
                </span>
                <span className="hidden sm:block text-[var(--text-body-sm)] font-medium text-[var(--color-text-muted)]">
                  تنظیمات مالی
                </span>
              </div>
              <div className="w-16 h-px bg-[var(--color-border)]" />
              <div className="flex items-center gap-[var(--space-2)]">
                <span className="w-8 h-8 rounded-full border-2 border-[var(--color-border)] text-[var(--text-caption)] font-medium flex items-center justify-center text-[var(--color-text-muted)]">
                  ۳
                </span>
                <span className="hidden sm:block text-[var(--text-body-sm)] font-medium text-[var(--color-text-muted)]">
                  ساخت کاربر
                </span>
              </div>
            </div>

            <div className="mt-[var(--space-4)] md:mt-[var(--space-8)]">
              <h1 className="text-[var(--text-display)] md:text-[40px] font-bold text-[var(--color-primary-700)] leading-[var(--leading-tight)] text-start">
                نام کسبوکار
              </h1>
              <p className="mt-[var(--space-4)] text-[var(--text-body-lg)] text-[var(--color-text-secondary)] leading-[var(--leading-normal)] text-start">
                نام تجاری خود را برای شروع وارد کنید.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-[var(--space-8)] md:mt-[var(--space-12)] space-y-[var(--space-6)]"
            >
              {/* Business Name */}
              <div>
                <Label
                  htmlFor="businessName"
                  className="block text-[var(--text-body)] font-medium text-[var(--color-text-primary)] mb-[var(--space-2)]"
                >
                  نام کسبوکار <span className="text-[var(--color-danger-500)]">*</span>
                </Label>
                <Input
                  id="businessName"
                  type="text"
                  value={businessName}
                  onChange={e => setBusinessName(e.target.value)}
                  placeholder="مثال: شرکت آریا تجارت"
                  className={cn(
                    'w-full text-[var(--text-body-lg)]',
                    errors.businessName &&
                      'border-[var(--color-danger-500)] focus-visible:outline-[var(--color-danger-500)]'
                  )}
                  aria-invalid={errors.businessName ? 'true' : 'false'}
                  aria-describedby={errors.businessName ? 'businessName-error' : undefined}
                  disabled={isSubmitting}
                  autoFocus
                />
                {errors.businessName && (
                  <p
                    id="businessName-error"
                    className="mt-[var(--space-1)] text-[var(--text-caption)] text-[var(--color-danger-500)] text-start"
                    role="alert"
                  >
                    {errors.businessName}
                  </p>
                )}
              </div>

              <Separator className="my-[var(--space-4)]" />

              <div className="flex flex-col sm:flex-row gap-[var(--space-3)]">
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={onBack}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto h-[52px] ps-[var(--space-5)] pe-[var(--space-5)]"
                >
                  بازگشت
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className={cn(
                    'w-full sm:w-auto h-[52px] ps-[var(--space-5)] pe-[var(--space-5)] flex-1',
                    'bg-[var(--color-accent-bronze-500)] text-white',
                    'hover:bg-[var(--color-accent-bronze-600)] active:bg-[var(--color-accent-bronze-700)]',
                    'focus-visible:outline-2 focus-visible:outline-[var(--color-accent-bronze-400)] focus-visible:outline-offset-2',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    'transition-colors duration-[var(--duration-fast)]'
                  )}
                >
                  {isSubmitting ? 'در حال ادامه...' : 'ادامه'}
                </Button>
              </div>
            </form>
          </div>
        </section>
      </main>

      <Separator className="my-[var(--space-12)]" />
      <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="ms-auto me-auto max-w-[var(--content-max-width-wide)] ps-[var(--gutter-mobile)] pe-[var(--gutter-mobile)] md:ps-[var(--gutter-desktop)] md:pe-[var(--gutter-desktop)] py-[var(--space-8)]">
          <div className="flex flex-wrap justify-center gap-[var(--space-4)] text-[var(--text-caption)] text-[var(--color-text-muted)] text-start">
            <a href="#/terms" className="hover:underline">
              قوانین
            </a>
            <a href="#/privacy" className="hover:underline">
              حریم خصوصی
            </a>
            <a href="#/contact" className="hover:underline">
              تماس
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
