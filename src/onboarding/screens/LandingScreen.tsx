import { useEffect, useState, type FormEvent } from 'react';
import { ChevronLeft, HardDrive, Plus, Upload, UserPlus } from 'lucide-react';

import { FullscreenToggle } from '@/components/ui/FullscreenToggle';

import ProfileAvatar from '../components/ProfileAvatar';
import { listProfiles } from '@/lib/ipc/onboarding';

type Profile = {
  id: string;
  username: string;
  business_name: string;
  currency?: string;
  is_dev_mode: boolean;
  coa_template?: string;
};

type LandingScreenProps = {
  onCreateProfile: () => void;
  onProfileSelect: (profile: Profile) => void;
};

const TEMPLATE_LABELS: Record<string, string> = {
  minimal: 'حداقل',
  standard: 'استاندارد',
  full: 'کامل',
};

const RESTORE_INFO_ID = 'landing-restore-info';

function templateLabel(profile: Profile): string {
  if (profile.is_dev_mode) return 'توسعه‌دهنده';
  return TEMPLATE_LABELS[profile.coa_template ?? 'standard'] ?? 'استاندارد';
}

function currencyLabel(currency?: string): string {
  if (!currency) return '';
  switch (currency) {
    case 'RIAL':
    case 'IRR':
      return 'ریال';
    case 'TOMAN':
      return 'تومان';
    default:
      return currency;
  }
}

export default function LandingScreen({ onCreateProfile, onProfileSelect }: LandingScreenProps) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRestoreInfo, setShowRestoreInfo] = useState(false);
  const [showDevBubble] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('show_dev_bubble') === 'true';
  });

  useEffect(() => {
    let cancelled = false;

    listProfiles(showDevBubble)
      .then(loaded => {
        if (cancelled) return;
        setProfiles(loaded);
      })
      .catch(() => {
        if (cancelled) return;
        setProfiles([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [showDevBubble]);

  const visibleProfiles = showDevBubble
    ? profiles
    : profiles.filter(profile => !profile.is_dev_mode);

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onCreateProfile();
  };

  const toggleRestoreInfo = () => setShowRestoreInfo(value => !value);

  if (loading) {
    return (
      <div
        dir="rtl"
        lang="fa"
        className="landing-screen relative flex min-h-[100dvh] w-full items-center justify-center px-4 py-6"
        aria-busy="true"
      >
        <div aria-hidden="true" className="landing-ambient fixed inset-0 z-0" />
        <div
          role="status"
          aria-live="polite"
          aria-label="در حال بارگذاری پروفایلها"
          className="relative z-10 flex flex-col items-center gap-3"
        >
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/25 border-t-amber-400" />
          <span className="text-sm text-[#9CA3AF]">در حال بارگذاری پروفایلها…</span>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" lang="fa" className="landing-screen relative h-[100dvh] w-full overflow-y-auto">
      <div aria-hidden="true" className="landing-ambient fixed inset-0 z-0" />
      <main className="relative z-10 flex min-h-[100dvh] items-center justify-center px-4 py-6 sm:px-6">
        <section aria-labelledby="landing-heading" className="landing-card relative z-10 w-full">
          <header className="flex items-center gap-3">
            <span className="landing-brand-badge" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 20V10" />
                <path d="M10 20V4" />
                <path d="M16 20v-6" />
                <path d="M22 20H2" />
              </svg>
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="landing-brand-word">SHAHRASP</span>
                <span dir="ltr" className="landing-version">
                  v1.0.0
                </span>
              </div>
            </div>
            <div className="ms-auto shrink-0">
              <FullscreenToggle />
            </div>
          </header>

          <h1 id="landing-heading" className="landing-h1 mt-4">
            انتخاب پروفایل
          </h1>
          <p className="landing-subtitle mt-2">
            برای شروع کار، یک پروفایل را انتخاب کنید یا پروفایل جدیدی بسازید.
          </p>

          <div className="landing-empty mt-5">
            {visibleProfiles.length > 0 ? (
              <div className="flex w-full flex-col gap-1">
                {visibleProfiles.map(profile => (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => onProfileSelect(profile)}
                    aria-label={`${profile.business_name} (${profile.username})`}
                    className="landing-row group"
                  >
                    <ProfileAvatar
                      coaTemplate={profile.coa_template}
                      isDevMode={profile.is_dev_mode}
                      className="h-10 w-10 shrink-0"
                      iconSize={18}
                    />
                    <span className="min-w-0 flex-1 text-start">
                      <span className="landing-row__name">{profile.business_name}</span>
                      <span className="landing-row__subtitle">
                        {[templateLabel(profile), currencyLabel(profile.currency)]
                          .filter(Boolean)
                          .join(' • ')}
                      </span>
                    </span>
                    <ChevronLeft
                      className="landing-row__chevron h-4 w-4 shrink-0 transition-transform"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center text-center">
                <span className="landing-icon-tile" aria-hidden="true">
                  <UserPlus className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <p className="landing-empty-title mt-3">هنوز پروفایلی ثبت نشده است</p>
                <p className="landing-empty-caption">
                  اولین پروفایل خود را برای مدیریت حساب‌ها و اسناد مالی ایجاد کنید.
                </p>
              </div>
            )}
          </div>

          <form className="mt-4" onSubmit={handleCreate}>
            <button type="submit" className="landing-cta">
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>ایجاد پروفایل جدید</span>
            </button>
          </form>

          <button
            type="button"
            onClick={toggleRestoreInfo}
            aria-expanded={showRestoreInfo}
            aria-controls={RESTORE_INFO_ID}
            className="landing-ghost mt-2"
          >
            <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>بازیابی از فایل پشتیبان</span>
          </button>

          {showRestoreInfo && (
            <div
              id={RESTORE_INFO_ID}
              role="region"
              aria-label="راهنمای بازیابی دستی"
              className="landing-info"
            >
              <p>برای بازیابی از فایل پشتیبان، ابتدا برنامه را ببندید.</p>
              <p>
                فایل پشتیبان را با <code dir="ltr">ledger.db</code> و در صورت وجود{' '}
                <code dir="ltr">ledger.db-wal</code> و <code dir="ltr">ledger.db-shm</code> در پوشه
                دادهٔ اپلیکیشن Tauri جایگزین کنید.
              </p>
              <p>سپس SHAHRASP را دوباره باز کنید.</p>
              <p>
                <strong>این عمل دادهٔ فعلی را جایگزین می‌کند.</strong>
              </p>
              <p>
                پذیرش فایل درون‌برنامهای فعلاً در دسترس نیست؛ برای آن به یک پلاگین dialog جدید Tauri
                و مدیریت restart نیاز است.
              </p>
            </div>
          )}

          <footer className="landing-footer mt-3">
            <HardDrive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>داده‌ها فقط روی این دستگاه ذخیره می‌شوند • نسخه 1.0.0</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
