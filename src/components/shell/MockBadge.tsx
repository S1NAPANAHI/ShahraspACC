import { useEffect } from 'react';
import { FlaskConicalIcon } from 'lucide-react';
import { MOCK_ENABLED, MOCK_EMPTY } from '@/lib/ipc/invoke';

/**
 * Unmissable indicator that the shell is running on mock fixtures
 * (D-046 default-on DEV gate). Renders nothing against real data.
 */
export default function MockBadge() {
  useEffect(() => {
    if (MOCK_ENABLED) {
      console.info(
        `[mock-data] active (${MOCK_EMPTY ? 'empty' : 'populated'}) — set VITE_MOCK_DATA=off for real IPC`
      );
    }
  }, []);

  if (!MOCK_ENABLED) return null;

  return (
    <span
      role="status"
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold"
      style={{
        background: 'var(--color-primary-100)',
        borderColor: 'var(--color-primary-500)',
        color: 'var(--color-primary-700)',
      }}
      title="داده‌های این نما ساختگی‌اند (حالت توسعه). برای داده واقعی: VITE_MOCK_DATA=off"
    >
      <FlaskConicalIcon className="size-3.5" aria-hidden="true" />
      داده نمایشی{MOCK_EMPTY ? ' — خالی' : ''}
    </span>
  );
}
