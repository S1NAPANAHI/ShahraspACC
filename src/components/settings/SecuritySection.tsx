import { useCallback, useState } from 'react';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { changePassword } from '@/lib/ipc/onboarding-auth';

interface SecuritySectionProps {
  userId: string;
}

interface Form {
  current: string;
  new: string;
  confirm: string;
}

const EMPTY_FORM: Form = { current: '', new: '', confirm: '' };

const CONTROL_STYLE: React.CSSProperties = {
  background: '#1E1E1E',
  color: '#F4F5F7',
  border: '1px solid transparent',
  borderRadius: '10px',
  paddingInline: '12px',
  height: '42px',
  fontSize: '14px',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
  textAlign: 'right',
  width: '100%',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  color: 'var(--fs-text-secondary)',
  fontSize: '13px',
  fontWeight: 500,
};

const HELPER_STYLE: React.CSSProperties = {
  margin: '8px 0 0',
  color: 'var(--fs-text-muted)',
  fontSize: '12px',
  lineHeight: 1.7,
};

const CARD_HEADER_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 12,
  marginBottom: 16,
};

const CARD_ICON_STYLE: React.CSSProperties = {
  flex: '0 0 32px',
  width: 32,
  height: 32,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 10,
  background: 'rgba(245, 158, 11, 0.12)',
  color: '#F59E0B',
};

const EYE_STYLE: React.CSSProperties = {
  position: 'absolute',
  insetInlineEnd: 12,
  cursor: 'pointer',
  color: 'var(--fs-text-muted)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 24,
  height: 24,
  border: 'none',
  background: 'transparent',
};

export default function SecuritySection({ userId }: SecuritySectionProps) {
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleChange = useCallback((key: keyof Form, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setMessage(null);
  }, []);

  const toggleShow = (key: 'current' | 'new' | 'confirm') => {
    if (key === 'current') setShowCurrent(v => !v);
    else if (key === 'new') setShowNew(v => !v);
    else setShowConfirm(v => !v);
  };

  const handleReset = useCallback(() => {
    setForm(EMPTY_FORM);
    setMessage(null);
  }, []);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setMessage(null);
      if (!form.current || !form.new || !form.confirm) {
        setMessage({ ok: false, text: 'همه فیلدها الزامی است' });
        return;
      }
      if (form.new.length < 8) {
        setMessage({ ok: false, text: 'رمز عبور جدید حداقل ۸ کاراکتر باشد' });
        return;
      }
      if (form.new !== form.confirm) {
        setMessage({ ok: false, text: 'رمز عبور جدید و تایید باید یکسان باشند' });
        return;
      }

      setPending(true);
      try {
        const result = await changePassword(userId, form.current, form.new);
        if (!result.success) {
          setMessage({ ok: false, text: 'تغییر رمز عبور انجام نشد' });
          return;
        }
        setForm(EMPTY_FORM);
        setMessage({ ok: true, text: 'رمز عبور با موفقیت تغییر کرد' });
      } catch (err) {
        setMessage({
          ok: false,
          text: err instanceof Error ? err.message : 'تغییر رمز عبور با خطا مواجه شد',
        });
      } finally {
        setPending(false);
      }
    },
    [userId, form]
  );

  return (
    <section dir="rtl" id="settings-security">
      <div className="space-y-3">
        <div style={CARD_HEADER_STYLE}>
          <span style={CARD_ICON_STYLE}>
            <KeyRound className="size-4" aria-hidden="true" />
          </span>
          <div style={{ minWidth: 0 }}>
            <h3
              style={{
                margin: 0,
                color: '#F4F5F7',
                fontSize: 16,
                fontWeight: 700,
                lineHeight: 1.4,
              }}
            >
              تغییر رمز عبور
            </h3>
            <p
              style={{
                margin: '2px 0 0',
                color: '#8E96A8',
                fontSize: 13,
                lineHeight: 1.6,
              }}
            >
              برای حفظ امنیت حساب، رمز عبور قوی و غیرتکراری انتخاب کنید.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="security-current" style={LABEL_STYLE}>
              رمز عبور فعلی
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
              <input
                id="security-current"
                type={showCurrent ? 'text' : 'password'}
                value={form.current}
                onChange={e => handleChange('current', e.target.value)}
                placeholder="رمز عبور فعلی را وارد کنید"
                autoComplete="current-password"
                style={{ ...CONTROL_STYLE, paddingInlineEnd: '40px' }}
              />
              <button
                type="button"
                onClick={() => toggleShow('current')}
                style={EYE_STYLE}
                aria-label={showCurrent ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'}
              >
                {showCurrent ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="security-new" style={LABEL_STYLE}>
              رمز عبور جدید
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
              <input
                id="security-new"
                type={showNew ? 'text' : 'password'}
                value={form.new}
                onChange={e => handleChange('new', e.target.value)}
                placeholder="رمز عبور جدید را وارد کنید"
                autoComplete="new-password"
                style={{ ...CONTROL_STYLE, paddingInlineEnd: '40px' }}
              />
              <button
                type="button"
                onClick={() => toggleShow('new')}
                style={EYE_STYLE}
                aria-label={showNew ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'}
              >
                {showNew ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <p style={HELPER_STYLE}>حداقل ۸ کاراکتر شامل حروف و اعداد</p>
          </div>

          <div>
            <label htmlFor="security-confirm" style={LABEL_STYLE}>
              تایید رمز عبور جدید
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
              <input
                id="security-confirm"
                type={showConfirm ? 'text' : 'password'}
                value={form.confirm}
                onChange={e => handleChange('confirm', e.target.value)}
                placeholder="تایید رمز عبور جدید را وارد کنید"
                autoComplete="new-password"
                style={{ ...CONTROL_STYLE, paddingInlineEnd: '40px' }}
              />
              <button
                type="button"
                onClick={() => toggleShow('confirm')}
                style={EYE_STYLE}
                aria-label={showConfirm ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'}
              >
                {showConfirm ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {message && (
            <p
              role={message.ok ? 'status' : 'alert'}
              style={{ margin: 0, fontSize: 13, color: message.ok ? '#10B981' : '#EF4444' }}
            >
              {message.text}
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={pending}
              className="shrink-0"
            >
              پاک کردن فیلدها
            </Button>
            <Button type="submit" size="sm" loading={pending} className="shrink-0">
              تغییر رمز عبور
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}