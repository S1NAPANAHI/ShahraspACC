import { Eye, EyeOff } from 'lucide-react';
import { GlassField } from './GlassField';
import { inputClass } from './ui';

export function PasswordField({
  value,
  onChange,
  showPassword,
  onToggle,
  error,
  placeholder,
  showStrength = false,
}: {
  value: string;
  onChange: (v: string) => void;
  showPassword: boolean;
  onToggle: () => void;
  error?: string;
  placeholder: string;
  showStrength?: boolean;
}) {
  const score = showStrength
    ? (() => {
        let s = 0;
        if (value.length >= 8) s += 1;
        if (/[A-Z]/.test(value)) s += 1;
        if (/[a-z]/.test(value)) s += 1;
        if (/[0-9]/.test(value)) s += 1;
        if (/[^A-Za-z0-9]/.test(value)) s += 1;
        return s;
      })()
    : 0;

  const barColor =
    score <= 1
      ? 'bg-red-500'
      : score === 2
        ? 'bg-amber-500'
        : score === 3
          ? 'bg-lime-500'
          : 'bg-green-500';
  const label = score <= 1 ? 'ضعیف' : score === 2 ? 'متوسط' : score === 3 ? 'خوب' : 'قوی';
  const width = `${(score / 5) * 100}%`;

  return (
    <GlassField label="رمز عبور *" error={error}>
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${inputClass} pl-10`}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80"
          aria-label="نمایش/پنهان‌سازی رمز عبور"
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {showStrength && (
        <div className="mt-1.5">
          <div className="mt-1.5 h-1 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${barColor}`}
              style={{ width: width }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className={value.length >= 8 ? 'text-green-400' : 'text-amber-400'}>
              رمز عبور باید حداقل ۸ کاراکتر باشد
            </span>
            <span className="text-white/50">{label}</span>
          </div>
        </div>
      )}
    </GlassField>
  );
}
