import { type ReactNode } from 'react';
import { LogOutIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface UtilityRailProps {
  /** Avatar link to the profile page (rendered at the rail top) */
  profileLink?: ReactNode;
  onLogout?: () => void;
}

/**
 * Slim icon rail pinned to the inline-end edge (left in RTL) holding
 * secondary utilities: profile, logout. The labeled main navigation
 * lives in the inline-start panel (right in RTL). Visible at md+ —
 * below md the header avatar link + drawer cover the same actions.
 */
export function UtilityRail({ profileLink, onLogout }: UtilityRailProps) {
  return (
    <div
      className="fixed end-0 top-[var(--topbar-height)] bottom-0 z-30 hidden w-16 flex-col items-center gap-2 border-s py-3 md:flex"
      style={{
        borderColor: 'var(--color-border)',
        background: 'var(--color-surface)',
      }}
      role="complementary"
      aria-label="ابزارهای کاربر"
    >
      {profileLink}
      <div className="flex-1" />
      {onLogout && (
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 rounded-xl"
          style={{ color: 'var(--color-danger-500)' }}
          onClick={onLogout}
          aria-label="خروج"
          title="خروج"
        >
          <LogOutIcon className="size-5" />
        </Button>
      )}
    </div>
  );
}
