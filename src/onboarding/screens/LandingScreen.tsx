import { useEffect, useState } from 'react';

import { Plus, Store } from 'lucide-react';

import AuthButton from '../components/AuthButton';
import { listProfiles } from '@/lib/ipc/onboarding';

type Profile = {
  id: string;
  username: string;
  business_name: string;
  is_dev_mode: boolean;
  coa_template?: string;
};

type LandingScreenProps = {
  onCreateProfile: () => void;
  onProfileSelect: (profile: Profile) => void;
};

const TEMPLATE_LABELS = { minimal: 'حداقل', standard: 'استاندارد', full: 'کامل' };

function templateLabel(profile: Profile): string {
  if (profile.is_dev_mode) return 'توسعه‌دهنده';
  return (
    (TEMPLATE_LABELS as Record<string, string>)[profile.coa_template ?? 'standard'] ?? 'استاندارد'
  );
}

const STORE_BUBBLE = {
  background:
    'radial-gradient(circle at 30% 25%, rgba(96,165,250,0.32) 0%, rgba(59,130,246,0.14) 45%, rgba(255,255,255,0.06) 100%)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(147,197,253,0.28)',
  boxShadow:
    '0 12px 32px rgba(0,0,0,0.45), 0 0 24px rgba(59,130,246,0.18), inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -8px 16px rgba(0,0,0,0.25)',
};

const ADD_BUBBLE = {
  background:
    'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 65%, rgba(255,255,255,0.01) 100%)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1.5px dashed rgba(255,255,255,0.24)',
  boxShadow: '0 12px 32px rgba(0,0,0,0.35), inset 0 1px 1px rgba(255,255,255,0.18)',
};

export default function LandingScreen({ onCreateProfile, onProfileSelect }: LandingScreenProps) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const showDevBubble = localStorage.getItem('show_dev_bubble') === 'true';
    listProfiles(showDevBubble)
      .then(loaded => setProfiles(loaded))
      .catch(() => setProfiles([]))
      .finally(() => setLoading(false));
  }, []);

  const showDevBubble = localStorage.getItem('show_dev_bubble') === 'true';
  const visibleProfiles = showDevBubble ? profiles : profiles.filter(p => !p.is_dev_mode);

  if (loading) {
    return (
      <div
        dir="rtl"
        className="relative min-h-screen w-full overflow-hidden bg-[#07080B] flex items-center justify-center p-6 select-none"
        style={{ fontFamily: '"Vazirmatn Variable", Vazirmatn, system-ui, sans-serif' }}
      >
        <div className="absolute -top-40 right-[15%] h-[520px] w-[520px] rounded-full bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent blur-[110px]" />
        <div className="absolute -bottom-44 left-[12%] h-[560px] w-[560px] rounded-full bg-gradient-to-tr from-blue-500/18 via-indigo-500/12 to-transparent blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[620px] rounded-full bg-white/[0.045] blur-[90px]" />
        <div className="relative z-10 w-10 h-10 border-4 border-white/40 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="relative min-h-screen w-full overflow-hidden bg-[#07080B] flex items-center justify-center p-6 select-none"
      style={{ fontFamily: '"Vazirmatn Variable", Vazirmatn, system-ui, sans-serif' }}
    >
      <div className="absolute -top-40 right-[15%] h-[520px] w-[520px] rounded-full bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent blur-[110px]" />
      <div className="absolute -bottom-44 left-[12%] h-[560px] w-[560px] rounded-full bg-gradient-to-tr from-blue-500/18 via-indigo-500/12 to-transparent blur-[120px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[620px] rounded-full bg-white/[0.045] blur-[90px]" />
      <div className="relative z-10 w-full max-w-[760px] text-center">
        <div className="text-xs font-semibold tracking-[0.25em] text-amber-400/90 mb-3">SHAHRASP</div>
        <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-2">
          انتخاب پروفایل
        </h2>
        <p className="mt-2 text-sm text-white/55">
          یکی از پروفایل‌های خود را انتخاب کنید یا پروفایل جدید بسازید.
        </p>

        {visibleProfiles.length > 0 ? (
          <div className="mt-10 dir-ltr flex flex-row-reverse items-start justify-center gap-12 md:gap-16">
            {visibleProfiles.map(profile => (
              <div
                key={profile.id}
                className="flex flex-col items-center w-[128px] group cursor-pointer"
              >
                <button
                  type="button"
                  onClick={() => onProfileSelect(profile)}
                  aria-label={profile.business_name}
                  className="relative w-[104px] h-[104px] rounded-full flex items-center justify-center transition-all duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-amber-400/50 focus-visible:outline-none"
                  style={STORE_BUBBLE}
                >
                  <div className="flex items-center justify-center w-full h-full">
                    <Store
                      className="w-9 h-9 text-blue-200"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </button>
                <div className="mt-3.5 text-center">
                  <div className="text-sm font-semibold text-white/95 leading-snug">
                    {profile.business_name}
                  </div>
                  <div className="mt-1 text-[11px] text-white/45">
                    {templateLabel(profile)} • فروشگاه
                  </div>
                </div>
              </div>
            ))}
            <div className="flex flex-col items-center w-[128px] group">
              <button
                type="button"
                onClick={onCreateProfile}
                aria-label="ایجاد پروفایل جدید"
                className="relative w-[104px] h-[104px] rounded-full flex items-center justify-center transition-all duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1 group-hover:border-amber-400/65 focus-visible:ring-2 focus-visible:ring-amber-400/50 focus-visible:outline-none"
                style={ADD_BUBBLE}
              >
                <div className="flex items-center justify-center w-full h-full">
                  <Plus
                    className="w-9 h-9 text-white/75 group-hover:text-amber-300 transition-colors"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </button>
              <div className="mt-3.5 text-center">
                <div className="text-sm font-semibold text-white/90 group-hover:text-amber-300 transition-colors">
                  پروفایل جدید
                </div>
                <div className="mt-1 text-[11px] text-white/40">ایجاد پروفایل و تنظیمات جدید</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center text-center">
            <h3 className="text-2xl font-semibold text-white tracking-tight">
              پروفایل خود را بسازید
            </h3>
            <p className="text-sm text-white/50 mt-2">هنوز پروفایلی ثبت نشده است...</p>
            <AuthButton variant="primary" onClick={onCreateProfile} className="mt-6">
              ایجاد پروفایل جدید
            </AuthButton>
          </div>
        )}
      </div>
    </div>
  );
}
