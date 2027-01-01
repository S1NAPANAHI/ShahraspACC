import { useState } from 'react';
import { SECURITY_QUESTIONS } from '../constants/createProfile';
import { verifySecurityAnswers } from '@/lib/ipc/onboarding-auth';
import { getErrorMessage } from '../utils/errors';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  username: string | null;
  onClose: () => void;
  onSuccess: (username: string, resetToken: string) => void;
}

export default function ForgotPasswordModal({
  isOpen,
  username,
  onClose,
  onSuccess,
}: ForgotPasswordModalProps) {
  if (!isOpen || !username) return null;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    try {
      const result = await verifySecurityAnswers(username, answers);
      onSuccess(username, result.reset_token);
    } catch (err) {
      setError('پاسخ‌های امنیتی اشتباه است: ' + getErrorMessage(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md p-6 bg-[#121212] border border-white/20 rounded-[var(--radius-lg)] shadow-[var(--shadow-4)]">
        <h2 className="text-[var(--text-h2)] font-bold text-white mb-[var(--space-2)]">
          بازیابی رمز عبور
        </h2>
        <p className="text-[var(--text-body)] text-white/60 mb-[var(--space-6)]">
          لطفاً به سوالات امنیتی پاسخ دهید
        </p>
        <div className="space-y-[var(--space-4)]">
          {SECURITY_QUESTIONS.map(q => (
            <div key={q.key}>
              <label className="block text-[var(--text-caption)] text-white/70 mb-[var(--space-2)]">
                {q.label}
              </label>
              <input
                type="text"
                placeholder="پاسخ خود را وارد کنید"
                value={answers[q.key] || ''}
                onChange={e => setAnswers({ ...answers, [q.key]: e.target.value })}
                className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white focus:border-[var(--color-primary-500)]"
              />
            </div>
          ))}
          {error && <p className="text-[var(--text-micro)] text-red-400">{error}</p>}
        </div>
        <div className="mt-[var(--space-8)] flex gap-[var(--space-3)]">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-lg text-white/70 hover:text-white border border-white/20 hover:bg-white/10 transition-colors"
          >
            انصراف
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 rounded-lg text-white bg-[var(--color-primary-500)] hover:bg-[var(--color-primary-600)] transition-colors"
          >
            تایید و ادامه
          </button>
        </div>
      </div>
    </div>
  );
}
