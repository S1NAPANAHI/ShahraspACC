import { useState } from 'react';
import { resetPassword } from '@/lib/ipc/onboarding-auth';
import { getErrorMessage } from '../utils/errors';

interface ResetPasswordModalProps {
  isOpen: boolean;
  username: string | null;
  resetToken: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ResetPasswordModal({
  isOpen,
  username,
  resetToken,
  onClose,
  onSuccess,
}: ResetPasswordModalProps) {
  if (!isOpen || !username || !resetToken) return null;

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (newPassword !== confirmPassword || newPassword.length < 8) {
      setError('رمز عبورها مطابقت ندارند یا کوتاه هستند');
      return;
    }
    try {
      await resetPassword(username, resetToken, newPassword);
      alert('رمز عبور با موفقیت تغییر کرد');
      onSuccess();
    } catch (err) {
      setError('خطا در تغییر رمز عبور: ' + getErrorMessage(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md p-6 bg-[#121212] border border-white/20 rounded-[var(--radius-lg)] shadow-[var(--shadow-4)]">
        <h2 className="text-[var(--text-h2)] font-bold text-white mb-[var(--space-2)]">
          تنظیم رمز عبور جدید
        </h2>
        <p className="text-[var(--text-body)] text-white/60 mb-[var(--space-6)]">
          رمز عبور جدید خود را وارد کنید
        </p>
        <div className="space-y-[var(--space-4)]">
          <div>
            <label className="block text-[var(--text-caption)] text-white/70 mb-[var(--space-2)]">
              رمز عبور جدید
            </label>
            <input
              type="password"
              placeholder="حداقل ۸ کاراکتر"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white focus:border-[var(--color-primary-500)]"
            />
          </div>
          <div>
            <label className="block text-[var(--text-caption)] text-white/70 mb-[var(--space-2)]">
              تکرار رمز عبور جدید
            </label>
            <input
              type="password"
              placeholder="تکرار رمز عبور جدید"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white focus:border-[var(--color-primary-500)]"
            />
          </div>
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
            تغییر رمز عبور
          </button>
        </div>
      </div>
    </div>
  );
}
