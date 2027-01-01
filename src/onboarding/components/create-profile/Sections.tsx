import { COA_TEMPLATES, SECURITY_QUESTIONS } from '../../constants/createProfile';
import ProfileAvatar from '../ProfileAvatar';
import { EyeToggle, FieldError, SectionTitle, inputClass } from './fields';

/** Windows 11 acrylic panel floating over the wallpaper. */
const glassPanel =
  'rounded-2xl border border-white/25 bg-white/15 p-5 shadow-[0_18px_50px_rgba(0,20,70,0.35)] backdrop-blur-xl md:p-6';

const fieldLabel = 'mb-1.5 block text-sm font-medium text-white/90 drop-shadow';

interface ProfileSectionProps {
  businessName: string;
  coaTemplate: string;
  currency: 'RIAL' | 'TOMAN';
  fiscalYearStart: string;
  errors: Record<string, string>;
  onBusinessNameChange: (value: string) => void;
  onTemplateChange: (id: string) => void;
  onCurrencyChange: (currency: 'RIAL' | 'TOMAN') => void;
  onFiscalYearStartChange: (value: string) => void;
}

export function ProfileSection({
  businessName,
  coaTemplate,
  currency,
  fiscalYearStart,
  errors,
  onBusinessNameChange,
  onTemplateChange,
  onCurrencyChange,
  onFiscalYearStartChange,
}: ProfileSectionProps) {
  return (
    <section className={glassPanel}>
      <SectionTitle step="۱">اطلاعات پروفایل</SectionTitle>
      <div className="mt-5 space-y-6">
        <div>
          <label htmlFor="cp-business" className={fieldLabel}>
            نام کسب‌وکار
          </label>
          <input
            id="cp-business"
            type="text"
            autoFocus
            autoComplete="off"
            placeholder="نام کسب‌وکار"
            value={businessName}
            onChange={e => onBusinessNameChange(e.target.value)}
            aria-invalid={errors.businessName ? true : undefined}
            aria-describedby={errors.businessName ? 'cp-business-error' : undefined}
            className={inputClass(Boolean(errors.businessName))}
          />
          <FieldError id="cp-business-error" message={errors.businessName} />
        </div>

        <div>
          <span id="cp-template-label" className={fieldLabel}>
            قالب حسابداری
          </span>
          <div
            role="radiogroup"
            aria-labelledby="cp-template-label"
            className="grid grid-cols-3 gap-3"
          >
            {COA_TEMPLATES.map(t => {
              const selected = coaTemplate === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onTemplateChange(t.id)}
                  className={`flex flex-col items-center rounded-xl border-2 px-3 py-4 text-center backdrop-blur-md transition focus:outline-none focus:ring-2 focus:ring-white/70 ${
                    selected
                      ? 'border-white bg-white/30 shadow-[0_14px_36px_rgba(0,20,70,0.40)]'
                      : 'border-white/25 bg-white/10 hover:bg-white/20'
                  }`}
                >
                  <ProfileAvatar coaTemplate={t.id} iconSize={22} className="h-12 w-12 shadow-md" />
                  <span className="mt-3 text-sm font-bold text-white drop-shadow">{t.label}</span>
                  <span className="mt-1 text-[11px] leading-5 text-white/75">{t.description}</span>
                  {selected && (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#0067C0]">
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      انتخاب‌شده
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span id="cp-currency-label" className={fieldLabel}>
            واحد پول
          </span>
          <div
            role="radiogroup"
            aria-labelledby="cp-currency-label"
            className="flex gap-1 rounded-lg border border-white/20 bg-black/25 p-1"
          >
            {(
              [
                { value: 'RIAL', label: 'ریال' },
                { value: 'TOMAN', label: 'تومان' },
              ] as const
            ).map(c => {
              const selected = currency === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onCurrencyChange(c.value)}
                  className={`flex-1 rounded-md py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-white/70 ${
                    selected
                      ? 'bg-white font-bold text-neutral-900 shadow'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="cp-fiscal" className={fieldLabel}>
            شروع سال مالی
          </label>
          <select
            id="cp-fiscal"
            value={fiscalYearStart}
            onChange={e => onFiscalYearStartChange(e.target.value)}
            className={inputClass(false)}
          >
            <option value="03-21">اول فروردین (۲۱ مارس)</option>
            <option value="01-01">اول ژانویه (۱ ژانویه)</option>
            <option value="07-01">اول جولای (۱ جولای)</option>
            <option value="10-01">اول اکتبر (۱ اکتبر)</option>
          </select>
        </div>
      </div>
    </section>
  );
}

interface PasswordSectionProps {
  password: string;
  confirmPassword: string;
  errors: Record<string, string>;
  showPassword: boolean;
  showConfirmPassword: boolean;
  onPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onTogglePassword: () => void;
  onToggleConfirmPassword: () => void;
}

export function PasswordSection({
  password,
  confirmPassword,
  errors,
  showPassword,
  showConfirmPassword,
  onPasswordChange,
  onConfirmPasswordChange,
  onTogglePassword,
  onToggleConfirmPassword,
}: PasswordSectionProps) {
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  return (
    <section className={glassPanel}>
      <SectionTitle step="۲">رمز عبور ورود</SectionTitle>
      <div className="mt-5 space-y-6">
        <div>
          <label htmlFor="cp-password" className={fieldLabel}>
            رمز عبور
          </label>
          <div className="relative">
            <input
              id="cp-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="حداقل ۴ کاراکتر"
              value={password}
              onChange={e => onPasswordChange(e.target.value)}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? 'cp-password-error' : 'cp-password-hint'}
              className={`${inputClass(Boolean(errors.password))} pe-11`}
            />
            <EyeToggle
              visible={showPassword}
              onToggle={onTogglePassword}
              label={showPassword ? 'پنهان‌کردن رمز عبور' : 'نمایش رمز عبور'}
            />
          </div>
          {errors.password ? (
            <FieldError id="cp-password-error" message={errors.password} />
          ) : (
            <p
              id="cp-password-hint"
              className={`mt-1.5 text-xs drop-shadow ${
                password.length >= 4 ? 'font-medium text-green-300' : 'text-white/70'
              }`}
            >
              {password.length >= 4
                ? 'طول رمز عبور کافی است'
                : 'رمز عبور باید حداقل ۴ کاراکتر باشد'}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="cp-confirm" className={fieldLabel}>
            تکرار رمز عبور
          </label>
          <div className="relative">
            <input
              id="cp-confirm"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="تکرار رمز عبور"
              value={confirmPassword}
              onChange={e => onConfirmPasswordChange(e.target.value)}
              aria-invalid={errors.confirmPassword ? true : undefined}
              aria-describedby={errors.confirmPassword ? 'cp-confirm-error' : undefined}
              className={`${inputClass(Boolean(errors.confirmPassword))} pe-11`}
            />
            <EyeToggle
              visible={showConfirmPassword}
              onToggle={onToggleConfirmPassword}
              label={showConfirmPassword ? 'پنهان‌کردن تکرار رمز عبور' : 'نمایش تکرار رمز عبور'}
            />
          </div>
          <FieldError id="cp-confirm-error" message={errors.confirmPassword} />
          {!errors.confirmPassword && passwordsMismatch && (
            <p className="mt-1.5 text-xs font-medium text-amber-200 drop-shadow">
              رمز عبورها مطابقت ندارند
            </p>
          )}
          {!errors.confirmPassword && passwordsMatch && (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-green-300 drop-shadow">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              رمز عبورها مطابق هستند
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

interface SecuritySectionProps {
  answers: Record<string, string>;
  errors: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

export function SecuritySection({ answers, errors, onChange }: SecuritySectionProps) {
  return (
    <section className={glassPanel}>
      <SectionTitle step="۳">بازیابی رمز عبور</SectionTitle>
      <p className="mt-3 text-xs leading-6 text-white/75 drop-shadow">
        این پاسخ‌ها فقط روی همین دستگاه ذخیره می‌شوند و برای بازیابی آفلاین رمز عبور، بدون نیاز به
        اینترنت، استفاده می‌شوند.
      </p>
      <div className="mt-5 space-y-6">
        {SECURITY_QUESTIONS.map(q => {
          const errorKey = `security_${q.key}`;
          const inputId = `cp-sec-${q.key}`;
          return (
            <div key={q.key}>
              <label htmlFor={inputId} className={fieldLabel}>
                {q.label}
              </label>
              <input
                id={inputId}
                type="text"
                autoComplete="off"
                placeholder="پاسخ خود را وارد کنید"
                value={answers[q.key] || ''}
                onChange={e => onChange(q.key, e.target.value)}
                aria-invalid={errors[errorKey] ? true : undefined}
                aria-describedby={errors[errorKey] ? `${inputId}-error` : undefined}
                className={inputClass(Boolean(errors[errorKey]))}
              />
              <FieldError id={`${inputId}-error`} message={errors[errorKey]} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
