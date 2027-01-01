import { SECURITY_QUESTIONS } from '../../constants/createProfile';
import { GlassField } from './GlassField';
import { inputClass } from './ui';
export function SecurityField({
  answers,
  onChange,
  errors,
}: {
  answers: Record<string, string>;
  onChange: (key: string, v: string) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-white/45 text-right leading-relaxed">
        این پاسخ‌ها فقط روی همین دستگاه ذخیره می‌شوند و برای بازیابی آفلاین رمز عبور استفاده
        می‌شوند.
      </p>
      {SECURITY_QUESTIONS.map(q => {
        const errorKey = `security_${q.key}`;
        return (
          <GlassField key={q.key} label={q.label} error={errors[errorKey]}>
            <input
              type="text"
              value={answers[q.key] ?? ''}
              onChange={e => onChange(q.key, e.target.value)}
              placeholder="پاسخ خود را وارد کنید"
              className={inputClass}
            />
          </GlassField>
        );
      })}
    </div>
  );
}
