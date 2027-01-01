import { useEffect, useState } from 'react';
import { Building2, ChevronRight, ChevronDown, User, Building, Users } from 'lucide-react';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';
import { createOnboardingUsername, createProfile } from '../hooks/useCreateProfile';
import { COA_TEMPLATES, SECURITY_QUESTIONS } from '../constants/createProfile';
import { SectionTitle } from '../components/create-profile/SectionTitle';
import { GlassField } from '../components/create-profile/GlassField';
import { TemplateCard } from '../components/create-profile/TemplateCard';
import { CurrencySegment } from '../components/create-profile/CurrencySegment';
import { PasswordField } from '../components/create-profile/PasswordField';
import { SecurityField } from '../components/create-profile/SecurityField';
import { FooterBar } from '../components/create-profile/FooterBar';
import { getOnboardingErrorMessage } from '../utils/errors';
import { inputClass, cardStyle } from '../components/create-profile/ui';

interface CreateProfileScreenProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (profile: OnboardingProfile) => void;
}
interface FormState {
  businessName: string;
  currency: 'RIAL' | 'TOMAN';
  coaTemplate: string;
  fiscalYearStart: string;
  password: string;
  confirmPassword: string;
  securityAnswers: Record<string, string>;
}
const INITIAL_FORM: FormState = {
  businessName: '',
  currency: 'RIAL',
  coaTemplate: 'standard',
  fiscalYearStart: '03-21',
  password: '',
  confirmPassword: '',
  securityAnswers: {},
};
const COA_ICON: Record<string, typeof User> = { minimal: User, standard: Building, full: Users };
const COA_TINT: Record<string, string> = {
  minimal: 'bg-emerald-500/15 border-emerald-400/25 text-emerald-300',
  standard: 'bg-blue-500/15 border-blue-400/25 text-blue-300',
  full: 'bg-amber-500/15 border-amber-400/25 text-amber-300',
};

export default function CreateProfileScreen({
  isOpen,
  onClose,
  onSuccess,
}: CreateProfileScreenProps) {
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [username, setUsername] = useState(createOnboardingUsername);

  useEffect(() => {
    if (!isOpen) return;
    setFormData(INITIAL_FORM);
    setErrors({});
    setSubmitError('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setUsername(createOnboardingUsername());
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isCreating) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isCreating, onClose]);

  if (!isOpen) return null;

  const update = (patch: Partial<FormState>, errorKey?: string) => {
    setFormData(prev => ({ ...prev, ...patch }));
    if (errorKey) {
      setErrors(prev => {
        if (!prev[errorKey]) return prev;
        const next = { ...prev };
        delete next[errorKey];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.businessName.trim()) newErrors.businessName = 'نام کسب‌وکار الزامی است';
    if (formData.password.length < 8) newErrors.password = 'رمز عبور باید حداقل ۸ کاراکتر باشد';
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'رمز عبورها مطابقت ندارند';
    SECURITY_QUESTIONS.forEach(q => {
      if (!formData.securityAnswers[q.key]?.trim())
        newErrors[`security_${q.key}`] = 'این فیلد الزامی است';
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validate()) return;
    setIsCreating(true);
    setSubmitError('');
    try {
      const profile = await createProfile({ ...formData, username });
      onSuccess(profile);
    } catch (error) {
      console.error('onboarding_complete_setup failed:', error);
      setSubmitError('خطا در ایجاد پروفایل: ' + getOnboardingErrorMessage(error));
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="relative create-profile-screen h-[100dvh] w-full overflow-x-hidden overflow-y-auto bg-[#07080B] text-zinc-100 select-none"
      style={{
        fontFamily: '"Vazirmatn Variable", Vazirmatn, system-ui, sans-serif',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <div className="pointer-events-none absolute -top-40 right-[12%] h-[540px] w-[540px] rounded-full bg-gradient-to-br from-amber-500/[0.12] via-orange-500/[0.08] to-transparent blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-48 left-[10%] h-[600px] w-[600px] rounded-full bg-gradient-to-tr from-blue-500/[0.15] via-indigo-500/[0.10] to-transparent blur-[130px]" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 h-[420px] w-[560px] rounded-full bg-white/[0.035] blur-[100px]" />
      <div className="relative z-10 mx-auto w-full max-w-[760px] px-4 py-8 md:py-10 pb-6">
        <header className="flex items-start justify-between gap-4 mb-6">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.10] flex items-center justify-center text-amber-400">
                <Building2 className="w-4 h-4" />
              </span>
              <h1 className="text-2xl font-bold text-white tracking-tight">ایجاد پروفایل جدید</h1>
            </div>
            <p className="text-sm text-white/50">اطلاعات کسب‌وکار و تنظیمات اولیه را وارد کنید</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white/[0.04] border border-white/[0.09] text-xs text-white/65 hover:text-white hover:bg-white/[0.08] transition-all"
          >
            <ChevronRight className="w-3.5 h-3.5" /> بازگشت به پروفایل‌ها
          </button>
        </header>
        {submitError && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-red-200/60 bg-red-500/20 px-4 py-2.5 text-sm font-medium text-[#FFD9D9] backdrop-blur-md"
          >
            {submitError}
          </p>
        )}
        <form onSubmit={handleSubmit} noValidate aria-label="ایجاد پروفایل جدید">
          <div className="relative rounded-[24px] p-6 md:p-7 overflow-hidden" style={cardStyle}>
            <SectionTitle step="۱">اطلاعات پروفایل</SectionTitle>
            <div className="space-y-4">
              <GlassField label="نام کسب‌وکار *" error={errors.businessName}>
                <input
                  type="text"
                  value={formData.businessName}
                  onChange={e => update({ businessName: e.target.value }, 'businessName')}
                  placeholder="مثلاً فروشگاه نمونه پارسیان"
                  className={inputClass}
                />
              </GlassField>
              <div>
                <label className="block text-xs text-white/60 mb-1.5">قالب حسابداری</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {COA_TEMPLATES.map(t => {
                    const Icon = COA_ICON[t.id] ?? User;
                    const selected = formData.coaTemplate === t.id;
                    return (
                      <TemplateCard
                        key={t.id}
                        id={t.id}
                        label={t.label}
                        description={t.description}
                        Icon={Icon}
                        tint={COA_TINT[t.id]}
                        selected={selected}
                        onSelect={() => update({ coaTemplate: t.id })}
                      />
                    );
                  })}
                </div>
              </div>
              <GlassField label="واحد پول">
                <CurrencySegment
                  value={formData.currency}
                  onChange={v => update({ currency: v })}
                />
              </GlassField>
              <GlassField label="شروع سال مالی">
                <div className="relative">
                  <select
                    value={formData.fiscalYearStart}
                    onChange={e => update({ fiscalYearStart: e.target.value })}
                    className={`${inputClass} appearance-none pl-9`}
                  >
                    <option value="03-21">اول فروردین (۲۱ مارس)</option>
                    <option value="01-01">اول ژانویه (۱ ژانویه)</option>
                    <option value="07-01">اول جولای (۱ جولای)</option>
                    <option value="10-01">اول اکتبر (۱ اکتبر)</option>
                  </select>
                  <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
                </div>
              </GlassField>
            </div>
          </div>
          <div
            className="relative rounded-[24px] p-6 md:p-7 overflow-hidden mt-5"
            style={cardStyle}
          >
            <SectionTitle step="۲">رمز عبور ورود</SectionTitle>
            <div className="space-y-4">
              <PasswordField
                value={formData.password}
                onChange={v => update({ password: v }, 'password')}
                showPassword={showPassword}
                onToggle={() => setShowPassword(v => !v)}
                error={errors.password}
                placeholder="حداقل ۸ کاراکتر"
                showStrength={true}
              />
              <PasswordField
                value={formData.confirmPassword}
                onChange={v => update({ confirmPassword: v }, 'confirmPassword')}
                showPassword={showConfirmPassword}
                onToggle={() => setShowConfirmPassword(v => !v)}
                error={errors.confirmPassword}
                placeholder="تکرار رمز عبور"
                showStrength={false}
              />
            </div>
          </div>
          <div
            className="relative rounded-[24px] p-6 md:p-7 overflow-hidden mt-5"
            style={cardStyle}
          >
            <SectionTitle step="۳">بازیابی رمز عبور</SectionTitle>
            <SecurityField
              answers={formData.securityAnswers}
              onChange={(k, v) =>
                update(
                  { securityAnswers: { ...formData.securityAnswers, [k]: v } },
                  `security_${k}`
                )
              }
              errors={errors}
            />
          </div>
          <FooterBar isCreating={isCreating} onCancel={onClose} onCreate={handleSubmit} />
        </form>
      </div>
    </div>
  );
}
