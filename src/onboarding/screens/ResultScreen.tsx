import { useState } from 'react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';

interface Result {
  tier_recommended: string;
  confidence: string;
  rationale: string[];
  modules_enabled: string[];
  modules_disabled: string[];
  onboarding_tasks_count: number;
}

const TIERS = [
  { id: 'LIGHT', label: 'فروشگاهی (سبک)', desc: 'برای کسبوکارهای خرد و تک‌مکان' },
  { id: 'SME', label: 'SME (متوسط)', desc: 'برای کسبوکارهای با چند کارمند' },
  { id: 'ENTERPRISE', label: 'سازمانی', desc: 'برای شرکتهای بزرگ و چندشعبه' },
] as const;

const MODULE_LABELS: Record<string, string> = {
  invoicing: 'فاکتور',
  purchasing: 'خرید',
  inventory: 'انبار',
  pos: 'صندوق فروش',
  receivables: 'دریافتنی‌ها',
  cheques: 'چک',
  multi_currency: 'چند ارزی',
  payroll: 'حقوق',
  fixed_assets: 'دارایی ثابت',
  manufacturing: 'تولید',
  projects: 'پروژه‌ها',
  online_orders: 'سفارش آنلاین',
  service_invoicing: 'خدمات',
  vat: 'مالیات',
  sana: 'مودیان',
};

export default function ResultScreen({
  result,
  onRestart,
}: {
  result: Result;
  onRestart: () => void;
}) {
  const [tier, setTier] = useState(result.tier_recommended);
  const [showLead, setShowLead] = useState(false);
  const [leadPhone, setLeadPhone] = useState('');
  const [leadOptIn, setLeadOptIn] = useState(false);
  const [leadDone, setLeadDone] = useState(false);
  const [tierModalOpen, setTierModalOpen] = useState(false);

  const currentTier = TIERS.find(t => t.id === tier)!;

  async function submitLead() {
    await fetch('http://localhost:3001/api/v1/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: leadPhone, opt_in_marketing: leadOptIn }),
    }).catch(() => {});
    setLeadDone(true);
  }

  function getEnabledModules() {
    return result.modules_enabled.map(m => MODULE_LABELS[m] || m);
  }

  function getDisabledModules() {
    return result.modules_disabled.map(m => MODULE_LABELS[m] || m);
  }

  return (
    <div className="mx-auto max-w-[960px] px-[var(--gutter-mobile)] py-[var(--space-10)]">
      <p className="text-[var(--text-body-sm)] text-[var(--color-text-secondary)]">
        بستهٔ پیشنهادی برای شما:
      </p>
      <h1 className="mt-[var(--space-2)] text-[var(--text-h1)] font-bold text-[var(--color-primary-700)]">
        {currentTier.label}
      </h1>

      <Separator className="my-[var(--space-6)]" />

      <h3 className="text-[var(--text-h3)] mb-[var(--space-3)]">
        چرا این بسته مناسب کسبوکار شماست؟
      </h3>
      <ul className="space-y-[var(--space-3)] text-[var(--text-body)] text-start leading-[var(--leading-normal)]">
        {result.rationale.map((r, i) => (
          <li key={i} className="flex gap-[var(--space-3)]">
            <span className="shrink-0 text-[var(--color-primary-500)]">•</span>
            <span>{r}</span>
          </li>
        ))}
      </ul>

      <Separator className="my-[var(--space-6)]" />

      <h3 className="text-[var(--text-h3)] mb-[var(--space-3)]">چه چیزی برای شما روشن می‌شود</h3>
      <div className="flex flex-wrap gap-[var(--space-2)]">
        {getEnabledModules().map(m => (
          <span
            key={m}
            className="inline-flex items-center h-8 rounded-full px-3 text-[var(--text-body-sm)] font-medium"
            style={{
              backgroundColor: 'var(--color-primary-50)',
              color: 'var(--color-primary-700)',
              border: '1px solid var(--color-primary-200)',
            }}
          >
            {m}
          </span>
        ))}
      </div>
      {getDisabledModules().length > 0 && (
        <p className="mt-[var(--space-4)] text-[var(--text-caption)] text-[var(--color-text-muted)]">
          خاموش می‌ماند: {getDisabledModules().join(' · ')}
        </p>
      )}

      <div className="mt-[var(--space-6)]">
        <Dialog open={showLead} onOpenChange={setShowLead}>
          <DialogTrigger>
            <Button variant="ghost" size="sm" className="text-[var(--text-body-sm)]">
              دریافت گزارش کامل (PDF)
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[480px]">
            <DialogHeader>
              <DialogTitle>دریافت گزارش کامل</DialogTitle>
              <DialogDescription>
                شماره موبایل خود را وارد کنید تا لینک گزارش برایتان پیامک شود.
              </DialogDescription>
            </DialogHeader>
            {leadDone ? (
              <DialogContent className="py-[var(--space-6)] text-center">
                <p className="text-[var(--text-body)] text-[var(--color-text-primary)]">
                  گزارش برای شما پیامک شد.
                </p>
              </DialogContent>
            ) : (
              <>
                <div className="space-y-[var(--space-4)] px-6">
                  <div>
                    <Label
                      htmlFor="lead-phone"
                      className="mb-[var(--space-2)] block text-[var(--text-body-sm)]"
                    >
                      شماره موبایل
                    </Label>
                    <Input
                      id="lead-phone"
                      dir="ltr"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                      value={leadPhone}
                      onChange={e => setLeadPhone(e.target.value)}
                      className="h-13"
                    />
                  </div>
                  <Label className="flex items-center gap-[var(--space-2)] cursor-pointer">
                    <Checkbox
                      checked={leadOptIn}
                      onCheckedChange={setLeadOptIn}
                      className="size-4"
                    />
                    <span className="text-[var(--text-body-sm)]">مایلم از پیشنهادها مطلع شوم</span>
                  </Label>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowLead(false)}>
                    بی‌خیال
                  </Button>
                  <Button onClick={submitLead} disabled={leadPhone.length < 10}>
                    ارسال
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-[var(--space-8)] space-y-[var(--space-4)]">
        <div>
          <p className="text-[var(--text-body-sm)] mb-[var(--space-2)]">تغییر بسته:</p>
          <Dialog open={tierModalOpen} onOpenChange={setTierModalOpen}>
            <DialogTrigger>
              <Button variant="outline" size="sm" className="w-full sm:w-auto">
                انتخاب بسته
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[400px]">
              <DialogHeader>
                <DialogTitle>انتخاب بسته</DialogTitle>
                <DialogDescription>
                  بسته‌ای را انتخاب کنید که با نیاز کسبوکار شما هم‌سو است.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-[var(--space-3)] px-6">
                {TIERS.map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTier(t.id);
                      setTierModalOpen(false);
                    }}
                    className="w-full text-start p-[var(--space-4)] rounded-[var(--radius-md)] border-2 transition-all"
                    style={{
                      borderColor:
                        tier === t.id ? 'var(--color-selected-border)' : 'var(--color-border)',
                      backgroundColor:
                        tier === t.id ? 'var(--color-selected-bg)' : 'var(--color-surface)',
                    }}
                  >
                    <div className="font-medium text-[var(--text-body)]">{t.label}</div>
                    <div className="text-[var(--text-body-sm)] text-[var(--color-text-secondary)] mt-[var(--space-1)]">
                      {t.desc}
                    </div>
                  </button>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Button size="lg" className="w-full sm:w-auto" style={{ height: '52px' }}>
          ایجاد حساب و ادامه
        </Button>
        <Button variant="outline" size="lg" className="w-full sm:w-auto" style={{ height: '52px' }}>
          قبلاً لایسنس دارید؟ فعال‌سازی
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onRestart}
          className="w-full sm:w-auto justify-start"
        >
          شروع مجدد
        </Button>
      </div>
    </div>
  );
}
