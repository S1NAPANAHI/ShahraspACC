import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronRight, Store } from 'lucide-react';

import { verifyLogin } from '@/lib/ipc/onboarding-auth';
import { COA_TEMPLATES } from '../constants/createProfile';

type LoginProfile = {
  id: string;
  username: string;
  business_name: string;
  is_dev_mode: boolean;
  coa_template?: string;
};

interface ProfileLoginScreenProps {
  isOpen: boolean;
  profile: LoginProfile | null;
  onClose: () => void;
  onSuccess: (profile: any) => void;
  onForgotPassword: (username: string) => void;
}

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {visible ? (
        <>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a13.16 13.16 0 0 1-1.67 2.68" />
          <path d="M6.61 6.61A13.5 13.5 0 0 0 1 12s4 8 11 8a9.74 9.74 0 0 0 5.39-1.61" />
          <line x1="2" y1="2" x2="22" y2="22" />
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
        </>
      )}
    </svg>
  );
}

export default function ProfileLoginScreen({
  isOpen,
  profile,
  onClose,
  onSuccess,
  onForgotPassword,
}: ProfileLoginScreenProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const t = setInterval(() => setLockoutSeconds(v => (v > 1 ? v - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [lockoutSeconds]);

  if (!isOpen || !profile) return null;

  const templateLabel = profile.is_dev_mode
    ? 'توسعه‌دهنده'
    : (COA_TEMPLATES.find(t => t.id === profile.coa_template)?.label ?? 'استاندارد');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setError('');
    try {
      const result = await verifyLogin(profile.username, password);
      onSuccess(result.profile);
    } catch (err) {
      const msg = (err as Error)?.message ?? '';
      if (msg.toLowerCase().includes('locked') || msg.includes('Try again in')) {
        const m = msg.match(/(\d+) seconds/);
        const secs = m ? parseInt(m[1], 10) : 0;
        setLockoutSeconds(secs);
        setError(msg);
      } else {
        setError('نام کاربری یا رمز عبور اشتباه است');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const capsuleStyle: React.CSSProperties = error
    ? {
        background: 'rgba(255,255,255,0.08)',
        backdropFilter: 'blur(28px) saturate(160%)',
        WebkitBackdropFilter: 'blur(28px) saturate(160%)',
        border: '1px solid rgba(255,120,120,0.45)',
        boxShadow:
          '0 12px 36px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.24), inset 0 -1px 0 rgba(255,255,255,0.06)',
        borderRadius: '9999px',
      }
    : focused
      ? {
          background: 'rgba(255,255,255,0.08)',
          backdropFilter: 'blur(28px) saturate(160%)',
          WebkitBackdropFilter: 'blur(28px) saturate(160%)',
          border: '1px solid rgba(255,255,255,0.38)',
          boxShadow:
            '0 12px 36px rgba(0,0,0,0.45), 0 0 0 3px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.30)',
          borderRadius: '9999px',
        }
      : {
          background: 'rgba(255,255,255,0.08)',
          backdropFilter: 'blur(28px) saturate(160%)',
          WebkitBackdropFilter: 'blur(28px) saturate(160%)',
          border: '1px solid rgba(255,255,255,0.18)',
          boxShadow:
            '0 12px 36px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.24), inset 0 -1px 0 rgba(255,255,255,0.06)',
          borderRadius: '9999px',
        };

  const submitStyle: React.CSSProperties =
    !password || isVerifying
      ? {
          background: 'rgba(255,255,255,0.10)',
          color: 'rgba(255,255,255,0.30)',
          cursor: 'not-allowed',
        }
      : { background: '#fbbf24', color: '#09090b', boxShadow: '0 4px 16px rgba(245,158,11,0.35)' };

  return (
    <div
      dir="rtl"
      className="relative profile-login-screen h-[100dvh] w-full overflow-y-auto bg-[#07090E] flex flex-col items-start sm:items-center justify-start sm:justify-center p-6 select-none"
      style={{ fontFamily: '"Vazirmatn Variable", Vazirmatn, system-ui, sans-serif' }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-20 w-[560px] h-[560px] rounded-full bg-amber-500/[0.12] blur-[130px]" />
        <div className="absolute -bottom-40 -left-24 w-[620px] h-[620px] rounded-full bg-blue-500/[0.16] blur-[130px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full bg-cyan-400/[0.07] blur-[110px]" />
      </div>

      <div className="relative z-10 w-full max-w-[380px] mx-auto text-center">
        <button
          type="button"
          onClick={onClose}
          className="mb-10 inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] border border-white/[0.10] px-3.5 py-1.5 text-xs text-white/65 hover:text-white hover:bg-white/[0.10] backdrop-blur-xl transition-all"
          aria-label="بازگشت به پروفایل‌ها"
        >
          بازگشت به پروفایل‌ها <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <div
          className="relative z-10 mx-auto"
          style={{
            width: 104,
            height: 104,
            background:
              'radial-gradient(circle at 32% 24%, rgba(125,211,252,0.38) 0%, rgba(59,130,246,0.20) 45%, rgba(15,23,42,0.55) 100%)',
            backdropFilter: 'blur(24px) saturate(150%)',
            WebkitBackdropFilter: 'blur(24px) saturate(150%)',
            border: '1px solid rgba(191,219,254,0.30)',
            boxShadow:
              '0 18px 45px rgba(0,0,0,0.55), 0 0 32px rgba(59,130,246,0.22), inset 0 1.5px 1px rgba(255,255,255,0.45), inset 0 -10px 18px rgba(0,0,0,0.30)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto',
          }}
        >
          <div className="absolute -inset-2 rounded-full bg-blue-400/10 blur-md -z-10 rounded-full" />
          <Store className="w-10 h-10 text-blue-100" strokeWidth={1.65} aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-white tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
          {profile.business_name}
        </h1>
        <div className="mt-1.5 text-xs text-white/50 flex items-center justify-center gap-2">
          <span>{templateLabel}</span>
          <span className="opacity-40">•</span>
          <span dir="ltr" className="font-mono">
            {profile.username}
          </span>
        </div>

        <div className="mt-8 text-right">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-white/70">رمز عبور</label>
            <button
              type="button"
              onClick={() => onForgotPassword(profile.username)}
              className="text-[11px] text-white/45 hover:text-amber-300 transition-colors"
            >
              رمز عبور را فراموش کردم؟
            </button>
          </div>
          <div
            className="relative flex items-center w-full h-[54px] rounded-full overflow-hidden transition-all duration-200"
            style={capsuleStyle}
          >
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="رمز عبور"
              value={password}
              onChange={e => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              disabled={isVerifying || lockoutSeconds > 0}
              autoFocus
              autoComplete="current-password"
              className="w-full h-full bg-transparent pr-6 pl-24 text-sm text-white placeholder:text-white/40 focus:outline-none text-right"
              aria-invalid={error ? true : undefined}
            />
            <div className="absolute left-2 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? 'پنهان‌کردن رمز عبور' : 'نمایش رمز عبور'}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.08] transition"
              >
                <EyeIcon visible={showPassword} />
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!password || isVerifying || lockoutSeconds > 0}
                aria-label="ورود"
                className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200"
                style={submitStyle}
              >
                {isVerifying ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>
          {error &&
            (lockoutSeconds > 0 ? (
              <p className="mt-3 text-xs text-amber-400 text-right">
                حساب موقتاً قفل شده است. {lockoutSeconds} ثانیه دیگر تلاش کنید.
              </p>
            ) : (
              <p className="mt-3 text-xs text-red-400 text-right">
                رمز عبور نادرست است. دوباره تلاش کنید.
              </p>
            ))}
        </div>

        <p className="mt-14 text-[11px] text-white/30 text-center">
          رمز عبور را می‌توانید بدون اینترنت و با پاسخ به سوالات امنیتی بازیابی کنید.
        </p>
      </div>
    </div>
  );
}
