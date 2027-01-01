import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { PasswordField } from '../../components/PasswordField';

interface Props {
  onComplete: (data: CreateUserData) => void;
  onBack: () => void;
}

interface CreateUserData {
  username: string;
  password: string;
  confirmPassword: string;
}

export default function CreateUserScreen({ onComplete, onBack }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Partial<CreateUserData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const newErrors: Partial<CreateUserData> = {};
    if (!username.trim()) {
      newErrors.username = 'نام کاربری الزامی است';
    } else if (username.length < 3) {
      newErrors.username = 'نام کاربری باید حداقل ۳ کاراکتر باشد';
    } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      newErrors.username = 'فقط حروف انگلیسی، اعداد و زیرخط مجاز است';
    }
    if (!password) {
      newErrors.password = 'رمز عبور الزامی است';
    } else if (password.length < 8) {
      newErrors.password = 'رمز عبور باید حداقل ۸ کاراکتر باشد';
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'تکرار رمز عبور مطابقت ندارد';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      onComplete({ username: username.trim(), password, confirmPassword });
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
              aria-valuenow={3}
              aria-valuemin={1}
              aria-valuemax={3}
            >
              <div className="flex items-center gap-[var(--space-2)]">
                <span className="w-8 h-8 rounded-full bg-[var(--color-primary-500)] text-white text-[var(--text-caption)] font-semibold flex items-center justify-center">
                  ✓
                </span>
                <span className="hidden sm:block text-[var(--text-body-sm)] font-medium text-[var(--color-text-muted)]">
                  اطلاعات کسبوکار
                </span>
              </div>
              <div className="w-16 h-px bg-[var(--color-primary-500)]" />
              <div className="flex items-center gap-[var(--space-2)]">
                <span className="w-8 h-8 rounded-full bg-[var(--color-primary-500)] text-white text-[var(--text-caption)] font-semibold flex items-center justify-center">
                  ✓
                </span>
                <span className="hidden sm:block text-[var(--text-body-sm)] font-medium text-[var(--color-text-muted)]">
                  تنظیمات مالي
                </span>
              </div>
              <div className="w-16 h-px bg-[var(--color-accent-bronze-500)]" />
              <div className="flex items-center gap-[var(--space-2)]">
                <span className="w-8 h-8 rounded-full bg-[var(--color-accent-bronze-500)] text-white text-[var(--text-caption)] font-semibold flex items-center justify-center">
                  ۳
                </span>
                <span className="hidden sm:block text-[var(--text-body-sm)] font-medium text-[var(--color-text-primary)]">
                  ساخت کاربر
                </span>
              </div>
            </div>

            <div className="mt-[var(--space-4)] md:mt-[var(--space-8)]">
              <h1 className="text-[var(--text-display)] md:text-[40px] font-bold text-[var(--color-primary-700)] leading-[var(--leading-tight)] text-start">
                ساخت کاربر مدیر
              </h1>
              <p className="mt-[var(--space-4)] text-[var(--text-body-lg)] text-[var(--color-text-secondary)] leading-[var(--leading-normal)] text-start">
                اطلاعات حساب کاربری خود را برای ورود به سیستم وارد کنید.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-[var(--space-8)] md:mt-[var(--space-12)] space-y-[var(--space-6)]"
            >
              {/* Username */}
              <div>
                <Label
                  htmlFor="username"
                  className="block text-[var(--text-body)] font-medium text-[var(--color-text-primary)] mb-[var(--space-2)]"
                >
                  نام کاربری <span className="text-[var(--color-danger-500)]">*</span>
                </Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="مثال: admin"
                  className={cn(
                    'w-full font-mono',
                    errors.username &&
                      'border-[var(--color-danger-500)] focus-visible:outline-[var(--color-danger-500)]'
                  )}
                  aria-invalid={errors.username ? 'true' : 'false'}
                  aria-describedby={errors.username ? 'username-error' : undefined}
                  disabled={isSubmitting}
                  autoFocus
                />
                {errors.username && (
                  <p
                    id="username-error"
                    className="mt-[var(--space-1)] text-[var(--text-caption)] text-[var(--color-danger-500)] text-start"
                    role="alert"
                  >
                    {errors.username}
                  </p>
                )}
                <p className="mt-[var(--space-1)] text-[var(--text-caption)] text-[var(--color-text-muted)] text-start">
                  فقط حروف انگلیسی، اعداد و زیرخط (min ۳ کاراکتر)
                </p>
              </div>

              {/* Password */}
              <PasswordField
                id="password"
                label="رمز عبور"
                value={password}
                onChange={setPassword}
                placeholder="حداقل ۸ کاراکتر"
                error={errors.password}
                disabled={isSubmitting}
                hint="حداقل ۸ کاراکتر"
                required
              />

              {/* Confirm Password */}
              <PasswordField
                id="confirmPassword"
                label="تکرار رمز عبور"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="تکرار رمز عبور"
                error={errors.confirmPassword}
                disabled={isSubmitting}
                required
              />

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
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      در حال ایجاد...
                    </>
                  ) : (
                    'ساخت کاربر و ورود'
                  )}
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
