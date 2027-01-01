import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface Props {
  onComplete: (data: FinancialSettingsData) => void;
  onBack: () => void;
}

interface COATemplate {
  id: string;
  label: string;
  description: string;
  modules: string[];
}

const COA_TEMPLATES: COATemplate[] = [
  {
    id: 'minimal',
    label: 'حداقل (Minimal)',
    description:
      'مودول‌های پایه: دفتر giornall، دفتر کل، تراز آزمایشی. مناسب کسبوکارهای بسیار کوچک.',
    modules: ['journal', 'ledger', 'trial_balance'],
  },
  {
    id: 'standard',
    label: 'استاندارد (Standard)',
    description:
      'مودول‌های پیشرفته: انبار، خرید، فروش، چک/سند، گزارش‌های مالی. مناسب کسبوکارهای متوسط.',
    modules: [
      'journal',
      'ledger',
      'trial_balance',
      'inventory',
      'purchase',
      'sales',
      'checks',
      'financial_reports',
    ],
  },
  {
    id: 'full',
    label: 'کامل (Full)',
    description: 'همه مودول‌ها: حسابداری هزینه، بودجه، پروجکشن، چند شعبه، API. مناسب سازمان‌ها.',
    modules: [
      'journal',
      'ledger',
      'trial_balance',
      'inventory',
      'purchase',
      'sales',
      'checks',
      'financial_reports',
      'cost_accounting',
      'budgeting',
      'multi_branch',
      'api',
    ],
  },
];

const CURRENCY_OPTIONS = [
  { value: 'RIAL', label: 'ریال (RIAL)' },
  { value: 'TOMAN', label: 'تومان (TOMAN)' },
];

const FISCAL_YEAR_START_OPTIONS = [
  { value: '03-21', label: 'اول فروردین (۲۱ مارس)' },
  { value: '01-01', label: 'اول ژانویه (۱ ژانویه)' },
  { value: '07-01', label: 'اول جولای (۱ جولای)' },
  { value: '10-01', label: 'اول اکتبر (۱ اکتبر)' },
];

interface FinancialSettingsData {
  currency: 'RIAL' | 'TOMAN';
  fiscalYearStart: string;
  coaTemplate: string;
}

export default function FinancialSettingsScreen({ onComplete, onBack }: Props) {
  const [currency, setCurrency] = useState<'RIAL' | 'TOMAN'>('RIAL');
  const [fiscalYearStart, setFiscalYearStart] = useState('03-21');
  const [coaTemplate, setCoaTemplate] = useState('standard');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    onComplete({ currency, fiscalYearStart, coaTemplate });
    setIsSubmitting(false);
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
              aria-valuenow={2}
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
              <div className="w-16 h-px bg-[var(--color-accent-bronze-500)]" />
              <div className="flex items-center gap-[var(--space-2)]">
                <span className="w-8 h-8 rounded-full bg-[var(--color-accent-bronze-500)] text-white text-[var(--text-caption)] font-semibold flex items-center justify-center">
                  ۲
                </span>
                <span className="hidden sm:block text-[var(--text-body-sm)] font-medium text-[var(--color-text-primary)]">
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
                تنظیمات مالی
              </h1>
              <p className="mt-[var(--space-4)] text-[var(--text-body-lg)] text-[var(--color-text-secondary)] leading-[var(--leading-normal)] text-start">
                واحد پول، سال مالی و قالب چارت حساب‌ها را انتخاب کنید.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-[var(--space-8)] md:mt-[var(--space-12)] space-y-[var(--space-6)]"
            >
              {/* Currency */}
              <div>
                <Label
                  htmlFor="currency"
                  className="block text-[var(--text-body)] font-medium text-[var(--color-text-primary)] mb-[var(--space-2)]"
                >
                  واحد پول
                </Label>
                <Select value={currency} onValueChange={v => v && setCurrency(v)}>
                  <SelectTrigger id="currency" className="w-full">
                    <SelectValue placeholder="انتخاب واحد پول" />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCY_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Fiscal Year Start */}
              <div>
                <Label
                  htmlFor="fiscalYearStart"
                  className="block text-[var(--text-body)] font-medium text-[var(--color-text-primary)] mb-[var(--space-2)]"
                >
                  شروع سال مالی
                </Label>
                <Select value={fiscalYearStart} onValueChange={v => v && setFiscalYearStart(v)}>
                  <SelectTrigger id="fiscalYearStart" className="w-full">
                    <SelectValue placeholder="انتخاب شروع سال مالی" />
                  </SelectTrigger>
                  <SelectContent>
                    {FISCAL_YEAR_START_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* COA Template */}
              <div>
                <Label className="block text-[var(--text-body)] font-medium text-[var(--color-text-primary)] mb-[var(--space-2)]">
                  قالب چارت حساب‌ها (COA)
                </Label>
                <div
                  className="space-y-[var(--space-3)]"
                  role="radiogroup"
                  aria-label="COA template"
                >
                  {COA_TEMPLATES.map(template => (
                    <label
                      key={template.id}
                      className={cn(
                        'flex cursor-pointer items-start gap-[var(--space-3)] p-[var(--space-4)] rounded-[var(--radius-md)] border transition-all duration-[var(--duration-fast)]',
                        coaTemplate === template.id
                          ? 'border-[var(--color-accent-bronze-500)] bg-[var(--color-accent-bronze-50)] shadow-[var(--shadow-1)]'
                          : 'border-[var(--color-border)] hover:border-[var(--color-accent-bronze-300)] hover:bg-[var(--color-accent-bronze-50)]'
                      )}
                    >
                      <input
                        type="radio"
                        name="coaTemplate"
                        value={template.id}
                        checked={coaTemplate === template.id}
                        onChange={() => setCoaTemplate(template.id)}
                        className="sr-only"
                        aria-label={template.label}
                      />
                      <div
                        className={cn(
                          'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5',
                          coaTemplate === template.id
                            ? 'border-[var(--color-accent-bronze-500)] bg-[var(--color-accent-bronze-500)]'
                            : 'border-[var(--color-border)]'
                        )}
                      >
                        {coaTemplate === template.id && (
                          <span
                            className="w-2 h-2 rounded-full bg-[var(--color-text-inverse)]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 text-start">
                        <p className="text-[var(--text-body)] font-semibold text-[var(--color-text-primary)]">
                          {template.label}
                        </p>
                        <p className="mt-[var(--space-1)] text-[var(--text-caption)] text-[var(--color-text-secondary)] leading-[var(--leading-normal)]">
                          {template.description}
                        </p>
                        <p className="mt-[var(--space-1)] text-[var(--text-micro)] text-[var(--color-text-muted)] font-mono text-start">
                          مودول‌ها: {template.modules.join('، ')}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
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
